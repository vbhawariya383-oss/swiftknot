import { GoogleGenAI } from '@google/genai';
import type {
  GeneratedAndroidFile,
  GeneratedProjectPayload,
  GenerateProjectRequest,
} from '../types.ts';
import {
  classifyFileKind,
  validateAndroidProjectFiles,
} from './safetyValidator.ts';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured on the server.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function packagePath(packageName: string): string {
  return packageName.replace(/\./g, '/');
}

export async function generateAndroidProject(
  req: GenerateProjectRequest,
): Promise<GeneratedProjectPayload> {
  const ai = getGeminiClient();
  const pkgDir = packagePath(req.packageName);
  const langLabel = req.language === 'kotlin' ? 'Kotlin' : 'Java';
  const mainExt = req.language === 'kotlin' ? 'kt' : 'java';

  const engineNote =
    req.projectType === 'game_2d'
      ? 'Build a complete, playable 2D game using Android Canvas + SurfaceView/View game loop (60fps frame timing, touch/button controls, score tracking, levels/difficulty progression, and synthesized Web/ToneGenerator/AudioTrack sound effects without external binary audio assets).'
      : req.projectType === 'game_3d'
        ? 'Use Android GLSurfaceView with OpenGL ES 2.0/3.0 shaders and touch controls (pure Android SDK, no missing external 3D engine native binaries).'
        : 'Build a clean, modern Android Material/AppCompat UI with responsive ConstraintLayout/LinearLayout XML views and working interactive features.';

  const systemInstruction = `You are a senior Android systems engineer generating a genuinely compilable Android Studio Gradle project.
Return strictly valid JSON matching the requested schema.
Requirements:
- Use Gradle 8.7 compatible Kotlin DSL (settings.gradle.kts, build.gradle.kts, app/build.gradle.kts, gradle.properties) with AGP 8.5.2 and compileSdk 34, targetSdk 34, minSdk ${req.minSdk}.
- Language: ${langLabel}. All source code under app/src/main/${req.language === 'kotlin' ? 'java' : 'java'}/${pkgDir}/ (MainActivity.${mainExt} and helper classes).
- Package name MUST be exactly "${req.packageName}".
- App name MUST be "${req.appName}".
- ${engineNote}
- Use ONLY stable, widely available AndroidX dependencies (androidx.core:core-ktx:1.13.1, androidx.appcompat:appcompat:1.7.0, com.google.android.material:material:1.12.0, androidx.constraintlayout:constraintlayout:2.1.4). Do NOT reference nonexistent libraries or binary PNG/MP3 files that aren't included in XML.
- Use vector XML drawables (app/src/main/res/drawable/ic_launcher_foreground.xml) and values/strings.xml, values/themes.xml, layout/activity_main.xml, and AndroidManifest.xml (avoiding mipmap references that don't exist by referencing @drawable/ic_launcher_foreground directly in AndroidManifest.xml android:icon and android:roundIcon, or providing drawable XMLs).
- NEVER include API keys, secrets, dangerous permissions (SMS, Call Log, Accessibility, System Alert Window, Install Packages), or hidden tracking.
- Output every required file cleanly with complete, non-placeholder compilable code.`;

  const userPrompt = `Create a complete Android project for:
App Name: ${req.appName}
Package Name: ${req.packageName}
Language: ${langLabel}
Project Type: ${req.projectType}
Min SDK: ${req.minSdk}

User App Description:
${req.prompt}

Required core files to include:
1. settings.gradle.kts
2. build.gradle.kts
3. gradle.properties (include android.useAndroidX=true and org.gradle.jvmargs=-Xmx2048m)
4. app/build.gradle.kts
5. app/src/main/AndroidManifest.xml
6. app/src/main/java/${pkgDir}/MainActivity.${mainExt} (plus any modular helper/view/game classes in the same package)
7. app/src/main/res/layout/activity_main.xml
8. app/src/main/res/values/strings.xml
9. app/src/main/res/values/themes.xml
10. app/src/main/res/drawable/ic_launcher_foreground.xml`;

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: userPrompt,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'high',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          versionName: { type: 'string' },
          planSummary: { type: 'string' },
          dependencies: {
            type: 'array',
            items: { type: 'string' },
          },
          files: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                path: { type: 'string' },
                content: { type: 'string' },
              },
              required: ['path', 'content'],
            },
          },
        },
        required: ['versionName', 'planSummary', 'dependencies', 'files'],
      },
    },
    store: false,
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty response when generating the Android project.');
  }

  let parsed: {
    versionName?: string;
    planSummary?: string;
    dependencies?: string[];
    files?: { path: string; content: string }[];
  };
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error('Gemini returned malformed JSON. Please retry generation.');
  }

  const rawFiles: GeneratedAndroidFile[] = (parsed.files || []).map((f) => ({
    path: f.path,
    content: f.content,
    fileKind: classifyFileKind(f.path),
  }));

  const validation = validateAndroidProjectFiles(rawFiles, req.packageName);
  if (!validation.ok) {
    throw new Error(`Generated project failed validation: ${validation.reason}`);
  }

  return {
    appName: req.appName,
    packageName: req.packageName,
    language: req.language,
    projectType: req.projectType,
    minSdk: req.minSdk,
    versionName: parsed.versionName?.slice(0, 32) || '1.0.0',
    planSummary: parsed.planSummary?.slice(0, 6000) || 'Android Gradle project generated by Gemini.',
    dependencies: Array.isArray(parsed.dependencies) ? parsed.dependencies.slice(0, 20) : [],
    files: validation.files,
  };
}

export interface GeminiRepairResult {
  explanation: string;
  suggestedFix: string;
  patches: { path: string; content: string }[];
}

export async function repairAndroidBuildError(params: {
  errorLogs: string;
  files: GeneratedAndroidFile[];
  packageName: string;
  attempt: number;
}): Promise<GeminiRepairResult> {
  const ai = getGeminiClient();

  const relevantFilesSummary = params.files
    .map((f) => `--- FILE: ${f.path} ---\n${f.content.slice(0, 12000)}`)
    .join('\n\n');

  const systemInstruction = `You are a senior Android build engineer performing minimal, surgical Gradle build error repairs.
Analyze the Gradle failure log, identify the exact root cause, and return ONLY the minimal file updates needed to fix the compilation or resource error.
Rules:
- Never change the application packageName ("${params.packageName}") or add dangerous Android permissions.
- Never embed API keys, credentials, or shell execution in Gradle files.
- Never rewrite unrelated working files—only include changed files in "patches".
- Provide complete updated content for each patched file.`;

  const userPrompt = `Build Repair Attempt #${params.attempt}

=== GRADLE ERROR LOGS ===
${params.errorLogs.slice(-14000)}

=== PROJECT FILES ===
${relevantFilesSummary.slice(0, 48000)}`;

  const interaction = await ai.interactions.create({
    model: 'gemini-4-hydrogen',
    input: userPrompt,
    system_instruction: systemInstruction,
    generation_config: {
      thinking_level: 'high',
    },
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: {
        type: 'object',
        properties: {
          explanation: { type: 'string' },
          suggestedFix: { type: 'string' },
          patches: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                path: { type: 'string' },
                content: { type: 'string' },
              },
              required: ['path', 'content'],
            },
          },
        },
        required: ['explanation', 'suggestedFix', 'patches'],
      },
    },
    store: false,
  });

  const rawText = interaction.output_text?.trim();
  if (!rawText) {
    throw new Error('Gemini returned an empty repair response.');
  }

  const parsed = JSON.parse(rawText) as {
    explanation?: string;
    suggestedFix?: string;
    patches?: { path: string; content: string }[];
  };

  if (!Array.isArray(parsed.patches) || parsed.patches.length === 0) {
    throw new Error('Gemini could not propose a file patch for this error.');
  }

  return {
    explanation: parsed.explanation || 'Root cause identified from Gradle compiler logs.',
    suggestedFix: parsed.suggestedFix || 'Applied targeted fix to affected project files.',
    patches: parsed.patches,
  };
}
