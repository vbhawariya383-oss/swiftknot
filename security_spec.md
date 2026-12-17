# Firestore Security Specification — SwiftKnot AI APK Builder

## 1. Data Invariants
1. A `UserProfile` document at `/users/{userId}` can only be read, created, or updated by the verified authenticated user whose `request.auth.uid == userId`. Collection listing is strictly denied.
2. Every `ApkProject` at `/apkProjects/{projectId}` has an immutable `ownerId` equal to the creator's `request.auth.uid` and an immutable `id` equal to `{projectId}`.
3. Every `ApkProjectFile` under `/apkProjects/{projectId}/files/{fileId}` and every `ApkBuildRecord` under `/apkProjects/{projectId}/builds/{buildId}` can only be accessed or mutated when the parent `/apkProjects/{projectId}` exists and belongs to `request.auth.uid`.
4. All timestamps (`createdAt`, `updatedAt`) are strictly bound to `request.time`.
5. `ApkBuildRecord` status locks once it reaches a terminal outcome (`success`, `failed`, `cancelled`, `unconfigured`).

## 2. Adversarial Payloads ("Dirty Dozen")
1. Unauthenticated read of `/apkProjects/{projectId}` -> `PERMISSION_DENIED`
2. Unverified email token writing `/apkProjects/{projectId}` -> `PERMISSION_DENIED`
3. Spoofed `ownerId` creating project for another user -> `PERMISSION_DENIED`
4. Cross-user `list` query on `/apkProjects` without matching `ownerId == request.auth.uid` -> `PERMISSION_DENIED`
5. Blanket `list` on `/users` -> `PERMISSION_DENIED`
6. Oversized `projectId` (> 128 chars or invalid characters) -> `PERMISSION_DENIED`
7. Shadow field injection (`isAdmin: true`) on `ApkProject` create/update -> `PERMISSION_DENIED`
8. Mutating immutable `ownerId` or `createdAt` on `ApkProject` update -> `PERMISSION_DENIED`
9. Client-forged `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`
10. Accessing `/apkProjects/{projectId}/files/{fileId}` when parent project belongs to another UID -> `PERMISSION_DENIED`
11. Modifying an `ApkBuildRecord` after `status` reached terminal `'success'` or `'failed'` -> `PERMISSION_DENIED`
12. Invalid `packageName` or `totalSizeBytes > 500000` payload -> `PERMISSION_DENIED`
