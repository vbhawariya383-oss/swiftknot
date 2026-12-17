import fs from 'fs';
import path from 'path';
import { importX509, jwtVerify } from 'jose';

export interface VerifiedUser {
  uid: string;
  email: string;
  name: string;
}

interface CertCache {
  certs: Record<string, string>;
  expiresAt: number;
}

const GOOGLE_CERTS_URL =
  'https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com';

let certCache: CertCache | null = null;
let cachedProjectId: string | null = null;

export function getFirebaseProjectId(): string {
  if (cachedProjectId) return cachedProjectId;
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (!fs.existsSync(configPath)) {
    throw new Error('firebase-applet-config.json not found on server.');
  }
  const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as {
    projectId?: string;
  };
  if (!parsed.projectId) {
    throw new Error('Firebase projectId missing in firebase-applet-config.json.');
  }
  cachedProjectId = parsed.projectId;
  return cachedProjectId;
}

async function fetchGooglePublicCerts(): Promise<Record<string, string>> {
  if (certCache && Date.now() < certCache.expiresAt) {
    return certCache.certs;
  }

  const res = await fetch(GOOGLE_CERTS_URL);
  if (!res.ok) {
    throw new Error(`Failed to fetch Firebase public keys (${res.status}).`);
  }

  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const ttlMs = maxAgeMatch ? Number(maxAgeMatch[1]) * 1000 : 3600_000;

  const certs = (await res.json()) as Record<string, string>;
  certCache = {
    certs,
    expiresAt: Date.now() + ttlMs,
  };
  return certs;
}

export async function verifyFirebaseBearerToken(
  authHeader: string | undefined,
): Promise<VerifiedUser> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('Missing Authorization Bearer token.');
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token || token.length > 8192) {
    throw new Error('Invalid token format.');
  }

  const [headerPart] = token.split('.');
  if (!headerPart) {
    throw new Error('Malformed JWT token.');
  }

  const decodedHeader = JSON.parse(
    Buffer.from(headerPart, 'base64url').toString('utf-8'),
  ) as { kid?: string; alg?: string };

  if (!decodedHeader.kid || decodedHeader.alg !== 'RS256') {
    throw new Error('Unsupported Firebase token header.');
  }

  const certs = await fetchGooglePublicCerts();
  const pem = certs[decodedHeader.kid];
  if (!pem) {
    throw new Error('Unknown Firebase token signing key.');
  }

  const projectId = getFirebaseProjectId();
  const key = await importX509(pem, 'RS256');
  const { payload } = await jwtVerify(token, key, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
  });

  if (typeof payload.sub !== 'string' || payload.sub.length === 0) {
    throw new Error('Firebase token missing subject.');
  }

  const email = typeof payload.email === 'string' ? payload.email : '';
  const emailVerified = payload.email_verified === true;
  if (!email || !emailVerified) {
    throw new Error('Verified email account required.');
  }

  return {
    uid: payload.sub,
    email,
    name: typeof payload.name === 'string' ? payload.name : email,
  };
}
