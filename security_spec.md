# Security Specification: SHS Exit Play Store–Style Reviews (v2)

## 1. Data Invariants
1. Every document in `/feedback/{feedbackId}` created under v2 must contain strictly allowed keys (`author`, `authorUid`, `sectionOrRole`, `rating`, `comment`, `status`, `schemaVersion`, `createdAt`, `likeCount`, `dislikeCount`, and optional `updatedAt` on edits) — zero PII (`email`, phone numbers).
2. Creating feedback requires an authenticated user with a verified email (`request.auth != null && request.auth.token.email_verified == true`), strict `authorUid == request.auth.uid` ownership binding, `likeCount == 0`, and `dislikeCount == 0`.
3. `rating` must be an integer between `1` and `5`.
4. `author` and `sectionOrRole` are bounded `1..60` characters; `comment` is bounded `1..280` characters.
5. `status` must always equal `'published'`, and `schemaVersion` must strictly equal `2`.
6. Public `get` and `list` queries are strictly scoped to `resource.data.status == 'published' && resource.data.schemaVersion == 2`.
7. `createdAt` and `authorUid` are strictly immutable after creation; `createdAt` on create and `updatedAt` on edit must equal `request.time`.
8. Reviews containing profanity, slurs, or phonetic sound-alike evasions are rejected both client-side and by the server-side RE2 guard on create and edit.
9. Authors (`resource.data.authorUid == request.auth.uid`) may edit only `author`, `sectionOrRole`, `rating`, `comment`, and `updatedAt`, and may delete their own review. Verified bootstrap moderators (`greengrassa13@gmail.com`, `zenitsua543@gmail.com`) can delete or list all reviews.
10. Verified users may react (`like` or `dislike`) via `/feedback/{feedbackId}/votes/{voterUid}` (`voterUid == request.auth.uid`), and every vote create/update/delete is atomically coupled via `getAfter`/`existsAfter` so parent `likeCount` and `dislikeCount` shift by the exact single-vote delta (`-1`, `0`, or `+1`). `allow list` on `/votes` is denied (`false`) to prevent voter scraping.

## 2. Adversarial Test Payloads ("Dirty Dozen")
1. **Unauthenticated create or vote**: Visitor without Google Sign-In calls `setDoc` or `updateDoc` -> `PERMISSION_DENIED`.
2. **Unverified email write**: User with `email_verified: false` attempts create/edit/vote/delete -> `PERMISSION_DENIED`.
3. **UID spoofing**: Authenticated user A writes `{ ...valid, authorUid: 'user_B' }` or votes under `/votes/user_B` -> `PERMISSION_DENIED`.
4. **Shadow field / PII injection**: `{ ...valid, email: 'leak@school.edu' }` or extra field -> `PERMISSION_DENIED` (`hasOnly` check).
5. **Fake initial vote counts**: Create with `{ ...valid, likeCount: 999 }` -> `PERMISSION_DENIED`.
6. **Non-owner edit or delete**: User B edits or deletes User A's review -> `PERMISSION_DENIED`.
7. **Author inflating own likeCount during edit**: Author edits `comment` AND `likeCount` together -> `PERMISSION_DENIED` (`affectedKeys().hasOnly(['author', 'sectionOrRole', 'rating', 'comment', 'updatedAt'])`).
8. **Out-of-sync vote count tampering**: Voter updates `likeCount` by `+5` without matching `/votes/{uid}` atomic transition -> `PERMISSION_DENIED` (`getAfter`/`existsAfter` check).
9. **Orphan vote write without parent counter sync**: Voter sets `/votes/{uid}` directly without updating `/feedback/{id}` -> `PERMISSION_DENIED`.
10. **Immutable field tampering on edit**: Author alters `createdAt` or `authorUid` or `schemaVersion` -> `PERMISSION_DENIED`.
11. **Profanity injected during edit**: Author updates `comment` cleanly at first, then edits to profanity -> `PERMISSION_DENIED` (`isValidFeedback` runs on update).
12. **Voter list scraping**: User runs `getDocs(collection(db, 'feedback', id, 'votes'))` -> `PERMISSION_DENIED` (`allow list: if false`).
