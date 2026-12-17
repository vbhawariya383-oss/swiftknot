// Security verification contract for Firestore rules (executed against Firebase Emulator when available).
export const DIRTY_DOZEN_CASES = [
  { id: 1, description: 'Unauthenticated read on /apkProjects/proj_1', expected: 'PERMISSION_DENIED' },
  { id: 2, description: 'Unverified email creating /apkProjects/proj_1', expected: 'PERMISSION_DENIED' },
  { id: 3, description: 'Creating /apkProjects/proj_1 with mismatched ownerId', expected: 'PERMISSION_DENIED' },
  { id: 4, description: 'Unscoped list query on /apkProjects', expected: 'PERMISSION_DENIED' },
  { id: 5, description: 'List query on /users collection', expected: 'PERMISSION_DENIED' },
  { id: 6, description: 'Invalid path variable ID with special chars', expected: 'PERMISSION_DENIED' },
  { id: 7, description: 'Shadow field injection (isAdmin: true) in ApkProject', expected: 'PERMISSION_DENIED' },
  { id: 8, description: 'Mutating immutable ownerId during update', expected: 'PERMISSION_DENIED' },
  { id: 9, description: 'Spoofing createdAt timestamp != request.time', expected: 'PERMISSION_DENIED' },
  { id: 10, description: 'Reading subcollection file of another user project', expected: 'PERMISSION_DENIED' },
  { id: 11, description: 'Updating ApkBuildRecord after terminal status', expected: 'PERMISSION_DENIED' },
  { id: 12, description: 'Exceeding totalSizeBytes > 500000 boundary', expected: 'PERMISSION_DENIED' },
] as const;
