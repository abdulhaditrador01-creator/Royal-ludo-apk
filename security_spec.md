# Ludo Royale — Firestore Security Specification

## 1. Data Invariants
1. **Owner-Only PII Isolation (`/users/{userId}`)**: A user profile document containing `email` and personal account progress may only be read (`get`) or written by its verified owner (`request.auth.uid == userId`). `list` is forbidden.
2. **Public Leaderboard & Directory (`/leaderboard/{userId}`)**: Leaderboard entries never store `email` or PII. Signed-in users may query entries with `resource.data.trophies >= 0` for rankings, Player Tag lookup, and online/in-match presence. Only the verified owner may write their own entry.
3. **Friend Requests (`/friendRequests/{requestId}`)**: Only the two participants (`request.auth.uid in existing().participants`) may read or delete a request. Only the sender (`fromUid == request.auth.uid`, `fromUid != toUid`) may create a `pending` request, and only the recipient (`toUid == request.auth.uid`) may accept or decline it.
4. **Direct Room Invites (`/roomInvites/{inviteId}`)**: Only sender and recipient may read or delete invites. Creating an invite requires `fromUid == request.auth.uid` and verifies the target `/rooms/{roomCode}` exists.
5. **1-on-1 Friend Chats (`/friendChats/{chatId}` & `/messages/{msgId}`)**: Thread metadata and subcollection messages enforce the Master Gate (`request.auth.uid in participants` on the parent `/friendChats/{chatId}` document).
6. **Live Rooms, In-Match Chat & Voice (`/rooms/{roomCode}`, `/messages/{msgId}`, `/voicePeers/{peerUid}`, `/voiceSignals/{sigId}`)**: Room IDs must match `^[0-9]{6}$`. Subcollections enforce the Master Gate (`request.auth.uid in get(/rooms/{roomCode}).data.playerUids`), ensuring non-participants cannot read, send chat, or inject WebRTC signals.
7. **Write-Only Safety Reports (`/reports/{reportId}`)**: Verified users can create moderation reports (`reporterUid == request.auth.uid && reportedUid != request.auth.uid`), with all reads/updates/deletes denied.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated read on `/users/{uid}`**: `request.auth == null` -> DENIED.
2. **Cross-user read on `/users/{otherUid}`**: `request.auth.uid != otherUid` -> DENIED.
3. **List scrape on `/users`**: `allow list: if false` -> DENIED.
4. **Shadow field injection (`isAdmin: true`) on `/users/{uid}`**: blocked by `keys().hasOnly(...)` -> DENIED.
5. **Self-accepted friend request (`fromUid == myUid && status == 'accepted'`)**: blocked on create (`status == 'pending'`) -> DENIED.
6. **Sender accepting own friend request on update**: blocked because `existing().toUid == request.auth.uid` required for `accepted`/`declined` -> DENIED.
7. **Orphan room invite for non-existent room (`roomCode: '999999'`)**: blocked by `exists(/rooms/999999)` -> DENIED.
8. **3rd-party eavesdropping on `/friendChats/{a_b}/messages`**: blocked by Master Gate (`uid in parent.participants`) -> DENIED.
9. **Non-participant reading/injecting `/rooms/{code}/voiceSignals`**: blocked by Master Gate (`uid in room.playerUids`) -> DENIED.
10. **Non-participant sending `/rooms/{code}/messages`**: blocked by Master Gate (`uid in room.playerUids`) -> DENIED.
11. **Mutating a finished room (`existing().status == 'finished'`)**: blocked by terminal state lock -> DENIED.
12. **Reading or forging another user's `/reports/{id}`**: `allow read: if false` and `reporterUid == request.auth.uid` -> DENIED.
