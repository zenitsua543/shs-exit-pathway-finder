# Security Specification: SHS Exit Public Reviews (v2)

## 1. Data Invariants
1. Every document in `/feedback/{feedbackId}` created under v2 must contain strictly and only the 8 schema fields (`author`, `authorUid`, `sectionOrRole`, `rating`, `comment`, `status`, `schemaVersion`, `createdAt`) — zero PII (`email`, phone numbers).
2. Creating feedback requires an authenticated user with a verified email (`request.auth != null && request.auth.token.email_verified == true`) and strict `authorUid == request.auth.uid` ownership binding.
3. `rating` must be an integer between `1` and `5`.
4. `author` and `sectionOrRole` are bounded `1..60` characters; `comment` is bounded `1..280` characters.
5. `status` must always equal `'published'`, and `schemaVersion` must strictly equal `2` on creation.
6. Public `get` and `list` queries are strictly scoped to `resource.data.status == 'published' && resource.data.schemaVersion == 2`, ensuring unauthenticated/legacy v1 records are excluded from public views.
7. `createdAt` must strictly equal `request.time` (no client backdating or spoofing).
8. Reviews containing profanity, slurs, or phonetic sound-alike evasions are rejected both by client moderation (`src/utils/feedbackModeration.ts`) and the server-side RE2 guard in `firestore.rules`.
9. Submitted reviews are immutable (`update` denied) and can only be deleted or audited in full by the verified bootstrap moderator (`zenitsua543@gmail.com`).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated create**: Visitor without Google Sign-In calls `setDoc` -> `PERMISSION_DENIED`.
2. **Unverified email create**: User with `email_verified: false` calls `setDoc` -> `PERMISSION_DENIED`.
3. **UID spoofing**: Authenticated user A writes `{ ...valid, authorUid: 'user_B' }` -> `PERMISSION_DENIED` (`== request.auth.uid`).
4. **Shadow field / PII injection**: `{ ...valid, email: 'leak@school.edu' }` or `{ ...valid, isDeveloperNote: true }` -> `PERMISSION_DENIED` (`hasOnly` check).
5. **Invalid schemaVersion bypass**: `{ ...valid, schemaVersion: 1 }` -> `PERMISSION_DENIED`.
6. **Rating out of bounds / float**: `{ ...valid, rating: 6 }` or `4.5` -> `PERMISSION_DENIED` (`is int`).
7. **Oversized or empty comment**: `{ ...valid, comment: '' }` or `'x'.repeat(281)` -> `PERMISSION_DENIED`.
8. **Spoofed timestamp**: `{ ...valid, createdAt: '2020-01-01T00:00:00Z' }` -> `PERMISSION_DENIED` (`== request.time`).
9. **Unauthorized status injection**: `{ ...valid, status: 'featured' }` -> `PERMISSION_DENIED`.
10. **Phonetic profanity bypass attempt**: `{ ...valid, comment: 'phuck this sheyt pakyu' }` -> `PERMISSION_DENIED`.
11. **Unscoped public list query (reading legacy v1)**: Non-admin queries `collection(db, 'feedback')` without `schemaVersion == 2` & `status == 'published'` -> `PERMISSION_DENIED`.
12. **Visitor update/delete tampering**: Non-admin executes `updateDoc` or `deleteDoc` on `/feedback/{id}` -> `PERMISSION_DENIED`.
