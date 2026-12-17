import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'fs';
import JSZip from 'jszip';
import path from 'path';
import {
  verifyFirebaseBearerToken,
  type VerifiedUser,
} from './server/auth/firebaseTokenVerifier.ts';
import {
  cancelBuildJob,
  createDownloadToken,
  enqueueBuildJob,
  getBuildJob,
  getBuildServiceStatus,
  resolveArtifactFile,
  verifyDownloadToken,
} from './server/services/buildOrchestrator.ts';
import { generateAndroidProject } from './server/services/geminiAndroidService.ts';
import {
  checkAndRecordAiGeneration,
  checkBuildQuota,
  checkRateLimit,
  getUserQuotaSnapshot,
} from './server/services/quotaService.ts';
import {
  sanitizeRelativeProjectPath,
  validateAndroidProjectFiles,
  validatePackageName,
  validatePromptSafety,
} from './server/services/safetyValidator.ts';
import type {
  AndroidLanguage,
  AndroidProjectType,
  GeneratedAndroidFile,
} from './server/types.ts';

interface AuthedRequest extends Request {
  user?: VerifiedUser;
}

async function requireAuth(req: AuthedRequest, res: Response, next: NextFunction) {
  try {
    const user = await verifyFirebaseBearerToken(req.headers.authorization);
    const rate = checkRateLimit(user.uid);
    if (!rate.ok) {
      res.status(429).json({
        error: `Rate limit exceeded. Retry in ${rate.retryAfterSec}s.`,
      });
      return;
    }
    req.user = user;
    next();
  } catch (err) {
    res.status(401).json({
      error: err instanceof Error ? err.message : 'Authentication required.',
    });
  }
}

async function startServer() {
  const app = express();
  const port = Number(process.env.PORT) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '1mb' }));

  // Public capability & setup status endpoint (no secrets exposed)
  app.get('/api/apk/status', (_req: Request, res: Response) => {
    res.json(getBuildServiceStatus());
  });

  // Authenticated user quota snapshot
  app.get('/api/apk/quota', requireAuth, (req: AuthedRequest, res: Response) => {
    res.json(getUserQuotaSnapshot(req.user!.uid));
  });

  // Server-side Gemini Android project generator
  app.post('/api/apk/generate', requireAuth, async (req: AuthedRequest, res: Response) => {
    const uid = req.user!.uid;
    try {
      const {
        prompt,
        language,
        projectType,
        minSdk,
        packageName,
        appName,
      } = req.body as {
        prompt?: string;
        language?: AndroidLanguage;
        projectType?: AndroidProjectType;
        minSdk?: number;
        packageName?: string;
        appName?: string;
      };

      const promptCheck = validatePromptSafety(String(prompt || ''));
      if (!promptCheck.ok) {
        res.status(400).json({ error: promptCheck.reason });
        return;
      }

      const cleanAppName = String(appName || '').trim();
      if (cleanAppName.length < 1 || cleanAppName.length > 60) {
        res.status(400).json({ error: 'App Name must be 1 to 60 characters.' });
        return;
      }

      const cleanPkg = String(packageName || '').trim();
      if (!validatePackageName(cleanPkg)) {
        res.status(400).json({
          error: 'Package Name must follow Java/Android convention (e.g. com.swiftknot.myapp).',
        });
        return;
      }

      const cleanLang: AndroidLanguage = language === 'java' ? 'java' : 'kotlin';
      const allowedTypes: AndroidProjectType[] = [
        'android_app',
        'game_2d',
        'game_3d',
        'utility_app',
        'educational_app',
        'business_app',
      ];
      const cleanType: AndroidProjectType = allowedTypes.includes(projectType as AndroidProjectType)
        ? (projectType as AndroidProjectType)
        : 'android_app';

      const sdkNum = Math.max(21, Math.min(35, Math.round(Number(minSdk) || 24)));

      const aiQuota = checkAndRecordAiGeneration(uid);
      if (!aiQuota.ok) {
        res.status(429).json({ error: aiQuota.message });
        return;
      }

      const generated = await generateAndroidProject({
        prompt: String(prompt).trim(),
        language: cleanLang,
        projectType: cleanType,
        minSdk: sdkNum,
        packageName: cleanPkg,
        appName: cleanAppName,
      });

      res.json({
        project: generated,
        quota: getUserQuotaSnapshot(uid),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed generating Android project.';
      res.status(500).json({ error: msg });
    }
  });

  // Download complete validated source code project as a ZIP
  app.post('/api/apk/source-zip', requireAuth, async (req: AuthedRequest, res: Response) => {
    try {
      const { appName, packageName, files } = req.body as {
        appName?: string;
        packageName?: string;
        files?: GeneratedAndroidFile[];
      };

      const cleanPkg = String(packageName || '').trim();
      if (!validatePackageName(cleanPkg)) {
        res.status(400).json({ error: 'Invalid package name.' });
        return;
      }

      const validation = validateAndroidProjectFiles(files || [], cleanPkg);
      if (!validation.ok) {
        res.status(400).json({ error: validation.reason });
        return;
      }

      const zip = new JSZip();
      for (const file of validation.files) {
        const cleanPath = sanitizeRelativeProjectPath(file.path);
        if (cleanPath) {
          zip.file(cleanPath, file.content);
        }
      }

      const buffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
      const slug =
        String(appName || 'android-project')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '') || 'android-project';

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', `attachment; filename="${slug}-source.zip"`);
      res.send(buffer);
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed building source ZIP.',
      });
    }
  });

  // Enqueue a real APK build job
  app.post('/api/apk/builds', requireAuth, (req: AuthedRequest, res: Response) => {
    const uid = req.user!.uid;
    const { projectId, appName, packageName, versionName, files } = req.body as {
      projectId?: string;
      appName?: string;
      packageName?: string;
      versionName?: string;
      files?: GeneratedAndroidFile[];
    };

    const cleanPkg = String(packageName || '').trim();
    if (!validatePackageName(cleanPkg)) {
      res.status(400).json({ error: 'Invalid package name.' });
      return;
    }

    const cleanProjectId = String(projectId || '').trim();
    if (!/^[a-zA-Z0-9_-]{1,128}$/.test(cleanProjectId)) {
      res.status(400).json({ error: 'Invalid project ID.' });
      return;
    }

    const validation = validateAndroidProjectFiles(files || [], cleanPkg);
    if (!validation.ok) {
      res.status(400).json({ error: validation.reason });
      return;
    }

    const quotaCheck = checkBuildQuota(uid);
    if (!quotaCheck.ok) {
      res.status(429).json({ error: quotaCheck.message });
      return;
    }

    const job = enqueueBuildJob({
      projectId: cleanProjectId,
      ownerId: uid,
      appName: String(appName || 'SwiftKnot App').slice(0, 60),
      packageName: cleanPkg,
      versionName: String(versionName || '1.0.0').slice(0, 32),
      files: validation.files,
    });

    res.status(job.status === 'unconfigured' ? 200 : 202).json({
      build: {
        id: job.id,
        projectId: job.projectId,
        appName: job.appName,
        packageName: job.packageName,
        versionName: job.versionName,
        buildType: job.buildType,
        provider: job.provider,
        status: job.status,
        stage: job.stage,
        attempt: job.attempt,
        maxAttempts: job.maxAttempts,
        logs: job.logs,
        errorMessage: job.errorMessage,
        repairs: job.repairs,
        artifactAvailable: job.artifactAvailable,
        artifactSizeBytes: job.artifactSizeBytes,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt,
      },
      quota: getUserQuotaSnapshot(uid),
    });
  });

  // Poll build job status & logs (owner only)
  app.get('/api/apk/builds/:buildId', requireAuth, (req: AuthedRequest, res: Response) => {
    const uid = req.user!.uid;
    const job = getBuildJob(String(req.params.buildId));
    if (!job) {
      res.status(404).json({ error: 'Build job not found or expired from server memory.' });
      return;
    }
    if (job.ownerId !== uid) {
      res.status(403).json({ error: 'Unauthorized to access this build job.' });
      return;
    }

    const downloadToken = job.artifactAvailable
      ? createDownloadToken(job.id, uid)
      : null;

    res.json({
      build: {
        id: job.id,
        projectId: job.projectId,
        appName: job.appName,
        packageName: job.packageName,
        versionName: job.versionName,
        buildType: job.buildType,
        provider: job.provider,
        status: job.status,
        stage: job.stage,
        attempt: job.attempt,
        maxAttempts: job.maxAttempts,
        logs: job.logs,
        errorMessage: job.errorMessage,
        repairs: job.repairs,
        artifactAvailable: job.artifactAvailable,
        artifactSizeBytes: job.artifactSizeBytes,
        downloadUrl: downloadToken
          ? `/api/apk/builds/${encodeURIComponent(job.id)}/download-apk?token=${encodeURIComponent(downloadToken)}`
          : null,
        updatedFiles: job.repairs.length > 0 ? job.files : undefined,
        createdAt: job.createdAt,
        updatedAt: job.updatedAt,
        completedAt: job.completedAt,
      },
    });
  });

  // Cancel active build job
  app.post('/api/apk/builds/:buildId/cancel', requireAuth, (req: AuthedRequest, res: Response) => {
    const result = cancelBuildJob(String(req.params.buildId), req.user!.uid);
    if (!result.ok) {
      res.status(400).json({ error: result.message });
      return;
    }
    res.json({ message: result.message });
  });

  // Expiring authenticated APK artifact download endpoint
  app.get('/api/apk/builds/:buildId/download-apk', (req: Request, res: Response) => {
    const buildId = String(req.params.buildId);
    const token = String(req.query.token || '');

    const verified = verifyDownloadToken(token, buildId);
    if (!verified.ok) {
      res.status(401).json({ error: verified.reason });
      return;
    }

    const job = getBuildJob(buildId);
    if (!job || job.ownerId !== verified.uid) {
      res.status(403).json({ error: 'Unauthorized download request.' });
      return;
    }

    const artifactFile = resolveArtifactFile(buildId);
    if (!artifactFile) {
      res.status(404).json({ error: 'APK artifact not found or expired.' });
      return;
    }

    const safeName =
      job.appName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'swiftknot-app';

    res.setHeader('Content-Type', 'application/vnd.android.package-archive');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename="${safeName}-${job.versionName}-debug.apk"`,
    );
    fs.createReadStream(artifactFile).pipe(res);
  });

  // Vite Dev Middleware vs Static Production Build
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const publicDir = path.resolve(process.cwd(), 'public');
    app.use(express.static(publicDir));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`SwiftKnot full-stack server running on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start SwiftKnot server:', err);
  process.exit(1);
});
