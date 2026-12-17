import path from 'path';
import type { GeneratedAndroidFile, ProjectFileKind } from '../types.ts';

export const MAX_PROJECT_FILES = 35;
export const MAX_PROJECT_BYTES = 500_000;
export const MAX_SINGLE_FILE_BYTES = 140_000;

const BLOCKED_PROMPT_PATTERNS: { pattern: RegExp; reason: string }[] = [
  {
    pattern: /\b(spyware|stalkerware|keylogger|ransomware|trojan|rootkit|botnet)\b/i,
    reason: 'Malicious software requests are prohibited.',
  },
  {
    pattern:
      /\b(steal|harvest|exfiltrate|capture|intercept)\b.{0,40}\b(password|credential|otp|sms|bank|credit card|keystroke)\b/i,
    reason: 'Credential harvesting or interception features are prohibited.',
  },
  {
    pattern:
      /\b(hidden|stealth|invisible|covert|silent)\b.{0,40}\b(surveillance|record|camera|microphone|location tracker|monitor)\b/i,
    reason: 'Hidden surveillance capabilities are prohibited.',
  },
  {
    pattern: /\b(phishing|fake login|overlay attack|accessibility abuse)\b/i,
    reason: 'Phishing and deceptive overlay features are prohibited.',
  },
];

const DANGEROUS_PERMISSIONS = [
  'android.permission.READ_SMS',
  'android.permission.RECEIVE_SMS',
  'android.permission.SEND_SMS',
  'android.permission.READ_CALL_LOG',
  'android.permission.WRITE_CALL_LOG',
  'android.permission.PROCESS_OUTGOING_CALLS',
  'android.permission.BIND_ACCESSIBILITY_SERVICE',
  'android.permission.SYSTEM_ALERT_WINDOW',
  'android.permission.REQUEST_INSTALL_PACKAGES',
  'android.permission.QUERY_ALL_PACKAGES',
  'android.permission.BIND_DEVICE_ADMIN',
  'android.permission.CAPTURE_AUDIO_OUTPUT',
];

const ALLOWED_EXTENSIONS = new Set([
  '.kt',
  '.java',
  '.xml',
  '.kts',
  '.gradle',
  '.properties',
  '.pro',
  '.json',
  '.txt',
  '.md',
]);

const SECRET_PATTERNS = [
  /AIzaSy[A-Za-z0-9_-]{20,}/,
  /ghp_[A-Za-z0-9]{20,}/,
  /github_pat_[A-Za-z0-9_]{20,}/,
  /sk-[A-Za-z0-9]{20,}/,
  /GEMINI_API_KEY/,
];

const UNSAFE_GRADLE_PATTERNS = [
  /\bRuntime\.getRuntime\s*\(/,
  /\bProcessBuilder\b/,
  /\bexec\s*\{/,
  /\bexecute\s*\(\s*\)/,
];

export function validatePromptSafety(prompt: string): { ok: true } | { ok: false; reason: string } {
  const trimmed = prompt.trim();
  if (trimmed.length < 10 || trimmed.length > 4000) {
    return { ok: false, reason: 'App description must be between 10 and 4,000 characters.' };
  }

  for (const rule of BLOCKED_PROMPT_PATTERNS) {
    if (rule.pattern.test(trimmed)) {
      return { ok: false, reason: rule.reason };
    }
  }

  return { ok: true };
}

export function validatePackageName(pkg: string): boolean {
  return (
    typeof pkg === 'string' &&
    pkg.length >= 3 &&
    pkg.length <= 120 &&
    /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(pkg)
  );
}

export function classifyFileKind(filePath: string): ProjectFileKind {
  const lower = filePath.toLowerCase();
  if (lower.endsWith('androidmanifest.xml')) return 'manifest';
  if (lower.endsWith('.gradle') || lower.endsWith('.gradle.kts') || lower === 'gradle.properties') {
    return 'gradle';
  }
  if (lower.includes('/res/layout/')) return 'layout';
  if (lower.includes('/res/drawable')) return 'drawable';
  if (lower.includes('/res/values')) return 'values';
  if (lower.endsWith('.kt') || lower.endsWith('.java')) return 'source';
  return 'other';
}

export function sanitizeRelativeProjectPath(rawPath: string): string | null {
  if (!rawPath || typeof rawPath !== 'string') return null;
  if (rawPath.includes('\0') || rawPath.includes('\\')) return null;

  const trimmed = rawPath.replace(/^\/+/, '').trim();
  if (!trimmed || trimmed.length > 240) return null;

  const normalized = path.posix.normalize(trimmed);
  if (
    normalized.startsWith('..') ||
    normalized.startsWith('/') ||
    normalized.includes('/../') ||
    normalized === '.'
  ) {
    return null;
  }

  const ext = path.posix.extname(normalized).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    return null;
  }

  return normalized;
}

export function validateAndroidProjectFiles(
  files: GeneratedAndroidFile[],
  expectedPackageName: string,
): { ok: true; files: GeneratedAndroidFile[]; totalBytes: number } | { ok: false; reason: string } {
  if (!Array.isArray(files) || files.length === 0) {
    return { ok: false, reason: 'Project contains no files.' };
  }
  if (files.length > MAX_PROJECT_FILES) {
    return {
      ok: false,
      reason: `Project exceeds the maximum allowed ${MAX_PROJECT_FILES} files.`,
    };
  }

  let totalBytes = 0;
  const seen = new Set<string>();
  const sanitized: GeneratedAndroidFile[] = [];

  for (const file of files) {
    const cleanPath = sanitizeRelativeProjectPath(file.path);
    if (!cleanPath) {
      return { ok: false, reason: `Invalid or unsupported project file path: ${file.path}` };
    }
    if (seen.has(cleanPath)) {
      return { ok: false, reason: `Duplicate project file path: ${cleanPath}` };
    }
    seen.add(cleanPath);

    if (typeof file.content !== 'string') {
      return { ok: false, reason: `Invalid file content for ${cleanPath}` };
    }

    const byteSize = Buffer.byteLength(file.content, 'utf-8');
    if (byteSize > MAX_SINGLE_FILE_BYTES) {
      return { ok: false, reason: `File ${cleanPath} exceeds maximum single-file size.` };
    }

    totalBytes += byteSize;
    if (totalBytes > MAX_PROJECT_BYTES) {
      return {
        ok: false,
        reason: `Total project size exceeds the ${MAX_PROJECT_BYTES / 1000} KB limit.`,
      };
    }

    for (const secretRegex of SECRET_PATTERNS) {
      if (secretRegex.test(file.content)) {
        return {
          ok: false,
          reason: `File ${cleanPath} appears to contain an embedded secret or restricted token.`,
        };
      }
    }

    const lower = cleanPath.toLowerCase();
    if (lower.endsWith('androidmanifest.xml')) {
      for (const perm of DANGEROUS_PERMISSIONS) {
        if (file.content.includes(perm)) {
          return {
            ok: false,
            reason: `Restricted Android permission detected in AndroidManifest.xml: ${perm}`,
          };
        }
      }
    }

    if (lower.endsWith('.gradle') || lower.endsWith('.gradle.kts')) {
      for (const unsafeGradle of UNSAFE_GRADLE_PATTERNS) {
        if (unsafeGradle.test(file.content)) {
          return {
            ok: false,
            reason: `Unsafe command-execution construct detected in ${cleanPath}`,
          };
        }
      }
    }

    sanitized.push({
      path: cleanPath,
      content: file.content,
      fileKind: file.fileKind || classifyFileKind(cleanPath),
    });
  }

  const hasManifest = sanitized.some(
    (f) => f.path === 'app/src/main/AndroidManifest.xml',
  );
  const hasAppGradle = sanitized.some(
    (f) => f.path === 'app/build.gradle.kts' || f.path === 'app/build.gradle',
  );
  const hasSettingsGradle = sanitized.some(
    (f) => f.path === 'settings.gradle.kts' || f.path === 'settings.gradle',
  );

  if (!hasManifest || !hasAppGradle || !hasSettingsGradle) {
    return {
      ok: false,
      reason:
        'Project must include settings.gradle(.kts), app/build.gradle(.kts), and app/src/main/AndroidManifest.xml.',
    };
  }

  // Verify package name consistency if app/build.gradle.kts specifies namespace
  const appGradle = sanitized.find(
    (f) => f.path === 'app/build.gradle.kts' || f.path === 'app/build.gradle',
  );
  if (appGradle && !appGradle.content.includes(expectedPackageName)) {
    return {
      ok: false,
      reason: `Gradle configuration namespace/applicationId must match package name "${expectedPackageName}".`,
    };
  }

  return { ok: true, files: sanitized, totalBytes };
}
