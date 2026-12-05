# Security Specification: SHS Exit Public Reviews

## 1. Data Invariants
1. Every document in `/feedback/{feedbackId}` must contain strictly and only the 6 schema fields (`author`, `sectionOrRole`, `rating`, `comment`, `status`, `createdAt`).
2. `rating` must be an integer between `1` and `5`.
3. `author` and `sectionOrRole` are bounded `1..60` characters; `comment` is bounded `1..280` characters.
4. `status` must always equal `'published'` on creation; list queries must filter explicitly with `where('status', '==', 'published')`.
5. `createdAt` must strictly equal `request.time` (no client backdating or spoofing).
6. Reviews containing blocklisted profanity/slurs are rejected both by client moderation (`src/utils/feedbackModeration.ts`) and server-side regex guard in `firestore.rules`.
7. Submitted reviews are immutable (`update` denied) and cannot be deleted by visitors (`delete` allowed only for verified bootstrap admin `zenitsua543@gmail.com`).

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Shadow field injection**: `{ ...valid, isDeveloperNote: true }` -> `PERMISSION_DENIED` (`hasOnly` check).
2. **Missing required field**: `{ author: 'A', rating: 5, comment: 'Good' }` -> `PERMISSION_DENIED` (`hasAll` check).
3. **Invalid ID poisoning**: `/feedback/${'a'.repeat(300)}` -> `PERMISSION_DENIED` (`isValidId`).
4. **Rating out of bounds (0 or 6)**: `{ ...valid, rating: 6 }` -> `PERMISSION_DENIED`.
5. **Non-integer rating**: `{ ...valid, rating: 4.5 }` -> `PERMISSION_DENIED` (`is int`).
6. **Oversized comment (>280 chars)**: `{ ...valid, comment: 'x'.repeat(281) }` -> `PERMISSION_DENIED`.
7. **Empty comment**: `{ ...valid, comment: '' }` -> `PERMISSION_DENIED`.
8. **Spoofed timestamp**: `{ ...valid, createdAt: '2020-01-01T00:00:00Z' }` -> `PERMISSION_DENIED` (`== request.time`).
9. **Unauthorized status injection**: `{ ...valid, status: 'featured' }` -> `PERMISSION_DENIED`.
10. **Profanity bypass attempt**: `{ ...valid, comment: 'you are a fucking idiot' }` -> `PERMISSION_DENIED`.
11. **Unscoped list query without status filter**: `getDocs(collection(db, 'feedback'))` -> `PERMISSION_DENIED`.
12. **Visitor update/delete tampering**: `updateDoc` / `deleteDoc` by unauthenticated visitor -> `PERMISSION_DENIED`.
