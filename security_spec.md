# Ludo Royale — Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only PII Isolation (`/users/{userId}`)**: A user profile document containing `email` and personal account progress may only be read (`get`) or written by its verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`). `list` is forbidden.
2. **Public Leaderboard Integrity (`/leaderboard/{userId}`)**: Leaderboard entries never store `email` or PII. Any signed-in user may `get` or `list` entries with `resource.data.trophies >= 0`, and only the verified owner may write their own entry.
3. **Room Code & Membership Integrity (`/rooms/{roomCode}`)**: Room IDs must match `^[0-9]{6}$`. Creation sets `hostUid == request.auth.uid`, `status == 'waiting'`, and `playerUids == [request.auth.uid]`. Updates are strictly partitioned into Join, Host Start/Config, Gameplay Turn/Reaction, and Leave actions, with terminal state locking once `status == 'finished'`.
4. **Temporal & Structural Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time`. All strings and arrays have explicit bounded sizes.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read on `/users/{uid}`**: `request.auth == null` -> DENIED.
2. **Cross-user read on `/users/{otherUid}`**: `request.auth.uid != otherUid` -> DENIED.
3. **List scrape on `/users`**: `allow list: if false` -> DENIED.
4. **Shadow field injection (`isAdmin: true`) on `/users/{uid}`**: blocked by `keys().hasOnly(...)` -> DENIED.
5. **Unverified email write on `/users/{uid}`**: `email_verified == false` -> DENIED.
6. **Spoofed timestamp (`createdAt: '2020-01-01'`) on `/users/{uid}`**: `incoming().createdAt != request.time` -> DENIED.
7. **Leaderboard PII / ghost field injection (`email: 'a@b.com'`) on `/leaderboard/{uid}`**: blocked by `keys().hasOnly(...)` -> DENIED.
8. **Room ID poisoning (`rooms/abc_invalid_long_id...`)**: fails `isValidRoomCode(roomCode)` -> DENIED.
9. **Host spoofing on room create (`hostUid: otherUid`)**: fails `incoming().hostUid == request.auth.uid` -> DENIED.
10. **Non-participant gameplay update on `/rooms/{roomCode}`**: caller not in `existing().playerUids` -> DENIED.
11. **Mutating a finished room (`existing().status == 'finished'`)**: blocked by terminal state lock -> DENIED.
12. **5th player join overflow (`playerUids.size() == 5`)**: blocked by `existing().playerUids.size() < 4` & `isValidRoom` -> DENIED.
