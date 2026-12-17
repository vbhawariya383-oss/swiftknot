export interface UserQuotaSnapshot {
  dailyBuildsUsed: number;
  dailyBuildsLimit: number;
  hourlyAiUsed: number;
  hourlyAiLimit: number;
  activeBuilds: number;
  maxConcurrentBuilds: number;
}

const DAILY_BUILD_LIMIT = Math.max(
  1,
  Number(process.env.APK_MAX_DAILY_BUILDS_PER_USER) || 10,
);
const HOURLY_AI_LIMIT = Math.max(
  1,
  Number(process.env.APK_MAX_HOURLY_AI_GENERATIONS) || 8,
);
const MAX_CONCURRENT_BUILDS_PER_USER = 2;
const MINUTE_API_LIMIT = 30;

const aiTimestamps = new Map<string, number[]>();
const minuteRequests = new Map<string, number[]>();
const dailyBuilds = new Map<string, { date: string; count: number }>();
const activeBuildIdsByUser = new Map<string, Set<string>>();

function todayDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function pruneOlderThan(list: number[], windowMs: number): number[] {
  const cutoff = Date.now() - windowMs;
  return list.filter((ts) => ts >= cutoff);
}

export function checkRateLimit(uid: string): { ok: true } | { ok: false; retryAfterSec: number } {
  const existing = pruneOlderThan(minuteRequests.get(uid) || [], 60_000);
  if (existing.length >= MINUTE_API_LIMIT) {
    const oldest = existing[0];
    const retryAfterSec = Math.max(1, Math.ceil((oldest + 60_000 - Date.now()) / 1000));
    minuteRequests.set(uid, existing);
    return { ok: false, retryAfterSec };
  }
  existing.push(Date.now());
  minuteRequests.set(uid, existing);
  return { ok: true };
}

export function checkAndRecordAiGeneration(
  uid: string,
): { ok: true } | { ok: false; message: string } {
  const recent = pruneOlderThan(aiTimestamps.get(uid) || [], 3_600_000);
  if (recent.length >= HOURLY_AI_LIMIT) {
    aiTimestamps.set(uid, recent);
    return {
      ok: false,
      message: `Hourly AI generation limit reached (${HOURLY_AI_LIMIT}/hour). Please try again shortly.`,
    };
  }
  recent.push(Date.now());
  aiTimestamps.set(uid, recent);
  return { ok: true };
}

export function checkBuildQuota(uid: string): { ok: true } | { ok: false; message: string } {
  const dateKey = todayDateKey();
  const entry = dailyBuilds.get(uid);
  const count = entry && entry.date === dateKey ? entry.count : 0;
  if (count >= DAILY_BUILD_LIMIT) {
    return {
      ok: false,
      message: `Daily APK build quota reached (${DAILY_BUILD_LIMIT} builds/day). Quota resets at midnight UTC.`,
    };
  }

  const active = activeBuildIdsByUser.get(uid)?.size || 0;
  if (active >= MAX_CONCURRENT_BUILDS_PER_USER) {
    return {
      ok: false,
      message: `You already have ${active} active build jobs running. Wait for one to finish or cancel it first.`,
    };
  }

  return { ok: true };
}

export function recordBuildStarted(uid: string, buildId: string) {
  const dateKey = todayDateKey();
  const entry = dailyBuilds.get(uid);
  if (!entry || entry.date !== dateKey) {
    dailyBuilds.set(uid, { date: dateKey, count: 1 });
  } else {
    entry.count += 1;
  }

  const set = activeBuildIdsByUser.get(uid) || new Set<string>();
  set.add(buildId);
  activeBuildIdsByUser.set(uid, set);
}

export function recordBuildFinished(uid: string, buildId: string) {
  const set = activeBuildIdsByUser.get(uid);
  if (set) {
    set.delete(buildId);
  }
}

export function getUserQuotaSnapshot(uid: string): UserQuotaSnapshot {
  const dateKey = todayDateKey();
  const entry = dailyBuilds.get(uid);
  const dailyUsed = entry && entry.date === dateKey ? entry.count : 0;
  const hourlyAi = pruneOlderThan(aiTimestamps.get(uid) || [], 3_600_000).length;
  const activeBuilds = activeBuildIdsByUser.get(uid)?.size || 0;

  return {
    dailyBuildsUsed: dailyUsed,
    dailyBuildsLimit: DAILY_BUILD_LIMIT,
    hourlyAiUsed: hourlyAi,
    hourlyAiLimit: HOURLY_AI_LIMIT,
    activeBuilds,
    maxConcurrentBuilds: MAX_CONCURRENT_BUILDS_PER_USER,
  };
}

export function getGlobalQuotaLimits() {
  return {
    maxDailyBuildsPerUser: DAILY_BUILD_LIMIT,
    maxHourlyAiGenerations: HOURLY_AI_LIMIT,
  };
}
