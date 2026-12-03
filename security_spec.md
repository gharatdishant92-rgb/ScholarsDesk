# Security Specification & Payload-First Verification

## Data Invariants

1. **Tenant & PII Isolation**: Every `students/{studentId}`, `roll_locks/{lockId}`, and `users/{userId}` document is strictly scoped to its authenticated, email-verified owner (`ownerId == request.auth.uid` or `userId == request.auth.uid`). Unauthenticated or unverified accounts have zero read or write access.
2. **No Shadow Fields**: Every write must pass strict `keys().hasAll(...)` and `keys().hasOnly(...)` schema validation, plus `affectedKeys().hasOnly(...)` on updates.
3. **Immutable Ownership & Creation Metadata**: `ownerId`, `uid`, `studentCode`, and `createdAt` cannot be modified after creation.
4. **Server-Enforced Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update must strictly equal `request.time`.
5. **Atomic Roll Number Uniqueness**: Creating a student requires an atomic batch creation of `/roll_locks/{ownerId}__{rollKey}` verified via `existsAfter(...)`, with `lockId == request.auth.uid + '__' + incoming().rollKey` and immutable `roll_locks` updates (`allow update: if false`).
6. **Bounded Resource Sizes**: Every path ID and string field enforces `isValidId()` (`<= 128` chars, `^[a-zA-Z0-9_\-]+$`) and explicit `.size()` bounds.

## The "Dirty Dozen" Adversarial Payloads

1. **Unauthenticated Student Read**: Anonymous client attempts `get /students/stu_1` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: Signed-in user with `email_verified: false` attempts `create /students/stu_1` -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Create**: User A attempts `create /students/stu_1` with `ownerId: "user_b"` -> `PERMISSION_DENIED`.
4. **Cross-Tenant PII Read**: User A attempts `get /students/stu_owned_by_b` -> `PERMISSION_DENIED`.
5. **Blanket List Query Scraping**: User A queries `/students` without `where("ownerId", "==", userA.uid)` -> `PERMISSION_DENIED`.
6. **Shadow Field Injection**: User A attempts `create /students/stu_1` with extra field `isAdmin: true` -> `PERMISSION_DENIED`.
7. **Timestamp Forgery**: User A attempts `create /students/stu_1` with client-supplied `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time` -> `PERMISSION_DENIED`.
8. **Immutable Field Mutation**: User A attempts `update /students/stu_1` modifying `ownerId` or `studentCode` -> `PERMISSION_DENIED`.
9. **Resource Exhaustion / ID Poisoning**: User A attempts `create /students/` with a 1.5KB junk `studentId` or 500-char `fullName` -> `PERMISSION_DENIED`.
10. **Invalid Enum / Value Poisoning**: User A attempts `update /students/stu_1` setting `academicYear: "10th Year"` or `email: "not-an-email"` -> `PERMISSION_DENIED`.
11. **Orphaned Student Without Roll Lock**: User A attempts `create /students/stu_1` without creating `/roll_locks/{uid}__{rollKey}` in the same batch -> `PERMISSION_DENIED`.
12. **Admin User Listing**: User A attempts `list /users` to enumerate other administrators' emails -> `PERMISSION_DENIED`.
