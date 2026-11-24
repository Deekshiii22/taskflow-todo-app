# TaskFlow Security Specification

## 1. Data Invariants
1. **Strict Multi-Tenant Isolation**: Every user's profile (`/users/{userId}`), projects (`/users/{userId}/projects/{projectId}`), and tasks (`/users/{userId}/tasks/{taskId}`) are strictly readable and writable only by the authenticated user whose `request.auth.uid == userId`.
2. **No PII Exposure**: User profile documents contain `email` and are never readable via blanket `isSignedIn()` rules or `list` queries.
3. **Referential Integrity on Projects**: If a task specifies a non-null `projectId`, that project document MUST exist (or be created in the same atomic batch via `existsAfter`) under `/users/{userId}/projects/{projectId}`.
4. **Immutable Ownership & Creation Timestamps**: `uid`/`ownerId` and `createdAt` cannot be modified after creation, and `createdAt`/`updatedAt` must equal `request.time`.
5. **Strict Schema Boundaries & Anti-Shadow-Update**: Only blueprint-declared keys are permitted; strings have strict `size()` limits, `priority` is strictly `low | medium | high`, `tags` is a bounded array (`<= 10` items), and IDs match `^[a-zA-Z0-9_\-]+$`.
6. **Completion State Consistency**: When `completed == true`, `completedAt` must be a valid `timestamp` (`request.time` when transitioning to completed); when `completed == false`, `completedAt` must be `null`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Task Creation**: Anonymous client creates `/users/u1/tasks/t1` -> Rejected (`isSignedIn()`).
2. **Cross-User Profile Read (PII Leak)**: User `u2` reads `/users/u1` -> Rejected (`isOwner(userId)`).
3. **Cross-User Task List Scraping**: User `u2` lists `/users/u1/tasks` -> Rejected (`isOwner(userId)` and `resource.data.ownerId == request.auth.uid`).
4. **Identity Spoofing on Create**: User `u1` creates `/users/u1/tasks/t1` with `ownerId: "u2"` -> Rejected (`incoming().ownerId == userId`).
5. **Shadow Update / Ghost Field Injection**: User `u1` updates task with `{ title: "Valid", isAdmin: true, updatedAt: request.time }` -> Rejected (`hasOnly` + `isValidTask`).
6. **Orphaned Project Reference**: User `u1` creates task with `projectId: "nonexistent_proj"` -> Rejected (`exists`/`existsAfter` check).
7. **ID Poisoning / 1MB Doc ID**: User `u1` creates `/users/u1/tasks/<2000-char-id>` -> Rejected (`isValidId(taskId)`).
8. **Value Poisoning (Oversized Title/Description)**: User `u1` creates task with 5000-char `title` -> Rejected (`title.size() <= 200`).
9. **Unbounded Array / Tag Bomb**: User `u1` creates task with `tags` containing 25 elements -> Rejected (`tags.size() <= 10`).
10. **Immutable Field Tampering**: User `u1` updates task trying to backdate `createdAt` or change `ownerId` -> Rejected (`affectedKeys().hasOnly(...)` + immutability checks).
11. **Client-Forged Timestamp**: User `u1` creates task with `createdAt` in the past instead of `request.time` -> Rejected (`createdAt == request.time`).
12. **Invalid Priority Enum / State Inconsistency**: User `u1` sets `priority: "urgent"` or `completed: false, completedAt: request.time` -> Rejected (`isValidTask`).
