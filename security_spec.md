# Security Specification — CahierScolaire Canada

## 1. Data Invariants
1. **Strict Ownership & Access Isolation**: Every document in `students`, `assignments`, `bulletins`, `absences`, and `notifications` is bound to `ownerUid`, `parentUid`, and `studentUid`. Unauthenticated reads or reads by unrelated users are strictly denied.
2. **No Orphaned Records**: No assignment, bulletin, absence, or notification can be created without an existing parent `students/{studentId}` document whose `ownerUid` matches.
3. **Immutable Ownership & Creation Timestamps**: `ownerUid`, `studentId`, `id`, and `createdAt` can never be altered after creation. `createdAt` and `updatedAt` must strictly match `request.time`.
4. **Tiered Action Updates**:
   - Students (`studentUid`) may only submit homework (`status: 'rendu'`, `studentNote`, `submittedAt`, `updatedAt`) when status is not yet `'corrigé'`.
   - Parents (`parentUid`) may only justify absences (`status: 'justifiée'`, `justificationReason`, `updatedAt`), acknowledge published bulletins (`parentAcknowledged`, `updatedAt`), and mark notifications as read (`isRead`, `updatedAt`).
   - Teachers/Workspace Owners (`ownerUid`) and Admins (`isAdmin()`) may create/grade assignments, publish/edit bulletins, and log/update absences.
5. **Verified Identity**: All write operations require `request.auth.token.email_verified == true`.
6. **Admin Bootstrapping & No Self-Escalation**: Users cannot write to `/admins/{uid}` or inject admin claims into `/users/{userId}`.

## 2. "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated List**: Listing `/assignments` with `auth == null`.
2. **Cross-Tenant Read**: Reading `/bulletins/{id}` where `ownerUid != caller.uid && parentUid != caller.uid && studentUid != caller.uid`.
3. **Identity Spoofing on Create**: Creating `/students/{id}` with `ownerUid: "victim_uid"` while authenticated as `"attacker_uid"`.
4. **Orphaned Assignment**: Creating `/assignments/{id}` referencing nonexistent `studentId: "ghost_student"`.
5. **Shadow Ghost Field**: Updating `/assignments/{id}` with `{ status: "rendu", isAdminOverride: true }`.
6. **Student Self-Grading**: Student (`studentUid == caller.uid`, `ownerUid != caller.uid`) updating `/assignments/{id}` to set `grade: 100, status: "corrigé"`.
7. **Post-Grading Tampering**: Student updating `/assignments/{id}` after `status == "corrigé"`.
8. **Parent Unpublishing Bulletin**: Parent (`parentUid == caller.uid`, `ownerUid != caller.uid`) changing `/bulletins/{id}` `overallAverage: 99` or `status: "brouillon"`.
9. **Resource Poisoning (Oversized String)**: Creating `/assignments/{id}` with a 50,000-character `instructions` field or invalid ID `../bad`.
10. **Timestamp Backdating**: Creating `/absences/{id}` with `createdAt` set to a client-chosen past timestamp instead of `request.time`.
11. **Unverified Email Write**: Creating `/notifications/{id}` when `request.auth.token.email_verified == false`.
12. **Admin Escalation**: Non-admin user attempting to write `/admins/{caller.uid}` to grant themselves global admin rights.
