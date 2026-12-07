# Security Specification (`security_spec.md`)

## 1. Data Invariants & Master Source of Truth

1. **Master Ownership Gate (`/patients/{patientId}`)**:
   - Every `PatientProfile` document is strictly owned by `ownerUid == request.auth.uid`.
   - Only authenticated users with a verified email (`request.auth.token.email_verified == true`) can create, update, or delete their own patient profiles.
   - `id`, `ownerUid`, and `createdAt` are immutable after creation.
   - `createdAt` and `updatedAt` must equal `request.time`.

2. **Relational Consistency Gate (`/reports/{reportId}`)**:
   - A `MedicalReport` cannot exist without a valid `patientId` that exists in `/patients/{patientId}` AND belongs to `request.auth.uid` (`get(/databases/$(database)/documents/patients/$(incoming().patientId)).data.ownerUid == request.auth.uid`).
   - Every report has `ownerUid == request.auth.uid`.
   - Read (`get` and `list`) access is strictly restricted to the owner (`resource.data.ownerUid == request.auth.uid`), preventing blanket reads or unauthorized query scraping.
   - Updates follow the Action-Based Update Pattern (`updateNotesAndTags` or `updateReportDetails`) using `incoming().diff(existing()).affectedKeys().hasOnly(...)` while wrapped in `isValidMedicalReport(incoming())`.

## 2. The "Dirty Dozen" Payloads

1. **Identity Spoofing on Report Creation**: Setting `ownerUid: "victim-uid"` while authenticated as `"attacker-uid"`.
2. **Orphaned Report Write**: Creating a report with `patientId: "non-existent-patient"` that does not exist in `/patients/{patientId}`.
3. **Cross-Tenant Relational Hijack**: Creating a report referencing a `patientId` owned by another user.
4. **Unverified Email Write**: Attempting to create a patient or report when `request.auth.token.email_verified == false`.
5. **Shadow / Ghost Field Injection (Create)**: Creating a report with an undeclared field `isAdminVerified: true`.
6. **Shadow / Ghost Field Injection (Update)**: Updating a report with an undeclared field `secretFlag: "bypass"`.
7. **Immortal Field Mutation (`ownerUid` / `createdAt` / `patientId`)**: Attempting to change `ownerUid`, `patientId`, or `createdAt` during an update.
8. **Client Timestamp Forgery**: Providing a past or future timestamp instead of `request.time` for `createdAt` or `updatedAt`.
9. **Path Variable ID Poisoning**: Using a document ID containing invalid characters or exceeding 128 chars.
10. **Denial of Wallet / Oversized String**: Sending a `summary` exceeding 4,000 characters or `title` exceeding 200 characters.
11. **Array Overflow & Type Poisoning**: Sending `tags` with 25 items (limit 10) or non-string first element `[12345]`.
12. **Unauthorized Cross-User List / Get Scraping**: Querying `/reports` or `/patients` belonging to another user's `ownerUid`.
