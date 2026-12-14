# Security Specification — Dr. Luis Bertín Rodríguez Morales Blog & Clinic Panel

## 1. Data Invariants

1. **Verified Admin Exclusivity**: Only an authenticated user whose `request.auth.token.email == 'dr.bertinrodriguezmorales@gmail.com'` AND `request.auth.token.email_verified == true` (or whose UID exists in `/admins/{uid}` with `email_verified == true`) can create, update, or delete articles, modify `/siteSettings/blog`, or read/manage `/appointments`.
2. **Draft Isolation**: Unauthenticated visitors and non-admin signed-in users can ONLY `get` or `list` `/articles/{articleId}` documents where `resource.data.status == 'published'`. Draft articles are invisible to non-admins.
3. **Appointment PII Isolation**: `/appointments/{appointmentId}` contains PII (`patientName`, `patientPhone`, `visitReason`). Only the verified admin can `get`, `list`, `update`, or `delete` appointment records. Patients cannot read or list any appointments.
4. **Immutable Audit Fields & Server Timestamps**: On `articles` creation, `authorUid == request.auth.uid`, `createdAt == request.time`, and `updatedAt == request.time`. On update, `authorUid` and `createdAt` are immutable and `updatedAt == request.time`. On `appointments` creation, `status == 'pending'`, `createdAt == request.time`, `updatedAt == request.time`. Once an appointment reaches a terminal state (`completed` or `cancelled`), only the verified admin can update it.
5. **Bounded Payload & Path ID Hardening**: Every document ID on single-doc operations matches `^[a-zA-Z0-9_\-]+$` with length `<= 128`. Every string field has an explicit `.size()` bound matching `firebase-blueprint.json`, and arrays (`hiddenDefaultIds`) are bounded to `<= 30` elements with element type checks.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Path | Adversarial Payload / Context | Expected Result |
|---|---------------|-------------|-------------------------------|-----------------|
| 1 | Unverified Email Spoofing | `/articles/art-1` (create) | Auth `{ email: "dr.bertinrodriguezmorales@gmail.com", email_verified: false }` | `PERMISSION_DENIED` |
| 2 | Shadow / Ghost Field Injection | `/articles/art-1` (create) | Admin adds `isVerified: true` extra key outside `hasOnly(...)` | `PERMISSION_DENIED` |
| 3 | Author UID Impersonation | `/articles/art-1` (create) | Admin sets `authorUid: "someone-else"` (`!= request.auth.uid`) | `PERMISSION_DENIED` |
| 4 | Backdated Client Timestamp | `/articles/art-1` (create) | Admin sends `createdAt: Timestamp(2020-01-01)` (`!= request.time`) | `PERMISSION_DENIED` |
| 5 | Immutable Field Tampering | `/articles/art-1` (update) | Admin alters `createdAt` or `authorUid` during edit | `PERMISSION_DENIED` |
| 6 | Resource Poisoning (Oversized Body) | `/articles/art-1` (create) | `bodyText` length `30000` chars (`> 25000` max) | `PERMISSION_DENIED` |
| 7 | Path Variable ID Poisoning | `/articles/../../bad$id` (create) | Document ID failing `^[a-zA-Z0-9_\-]+$` | `PERMISSION_DENIED` |
| 8 | Draft Article Scraping | `/articles` (list without filter) | Public user runs `list` without `where('status', '==', 'published')` | `PERMISSION_DENIED` |
| 9 | Appointment PII Leak (Non-Admin Read) | `/appointments/apt-1` (get/list) | Signed-in non-admin user tries to read patient phone/name | `PERMISSION_DENIED` |
| 10 | Appointment State Shortcutting | `/appointments/apt-1` (create) | Public visitor submits `status: "confirmed"` instead of `"pending"` | `PERMISSION_DENIED` |
| 11 | Privilege Escalation on `/admins` | `/admins/{myUid}` (create) | Non-admin user tries to create `{ role: "admin" }` for themselves | `PERMISSION_DENIED` |
| 12 | Unbounded Array / Value Poisoning | `/siteSettings/blog` (update) | `hiddenDefaultIds` with 35 entries or non-string first element `[123]` | `PERMISSION_DENIED` |
