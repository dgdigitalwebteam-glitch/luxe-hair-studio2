# Security Specification — Luxe Hair Studio

## 1. Data Invariants

1. **Public Catalog Integrity (`services`, `stylists`)**:
   - No PII is ever stored in `services` or `stylists`.
   - Unauthenticated visitors and clients may only `get` or `list` documents where `active == true`; administrators may read and manage all records.
   - Only verified studio administrators (`isAdmin()`) may create, update, or delete `services` and `stylists`.
2. **PII Isolation (`users/{userId}`)**:
   - Client email, phone number, and personal hair notes reside strictly in `/users/{userId}`.
   - Only the authenticated, email-verified owner (`userId == request.auth.uid`) or a verified administrator may `get` or `update` a client profile. No client may `list` `/users`.
   - Clients cannot self-assign admin privileges or alter `uid` / `email` / `createdAt`.
3. **Referential & Temporal Integrity (`appointments/{appointmentId}`)**:
   - Every newly created appointment MUST belong to the caller (`clientId == request.auth.uid`), start with `status == 'confirmed'`, and reference an existing active service (`/services/{serviceId}`) and active stylist (`/stylists/{stylistId}`).
   - `createdAt` must equal `request.time` on creation and remain immutable forever; `updatedAt` must equal `request.time` on every write.
4. **Terminal State Locking (`appointments/{appointmentId}`)**:
   - Once an appointment reaches `'completed'` or `'cancelled'`, clients cannot re-open, reschedule, or modify it. Only a verified administrator may update a terminal record.
5. **Secure List Queries**:
   - `allow list` on `/appointments` requires `isSignedIn() && (resource.data.clientId == request.auth.uid || isAdmin())`, preventing unauthorized query scraping even if the client SDK is bypassed.

## 2. The "Dirty Dozen" Adversarial Payloads

| # | Attack Vector | Target Collection | Expected Result | Rule Guard |
|---|---------------|-------------------|-----------------|------------|
| 1 | Shadow/Ghost Field Injection (`isVip: true`, `discount: 100`) | `/appointments/{id}` | `PERMISSION_DENIED` | `data.keys().hasOnly(...)` in `isValidAppointment` |
| 2 | Identity Spoofing (`clientId: "other-user-uid"`) | `/appointments/{id}` | `PERMISSION_DENIED` | `data.clientId == request.auth.uid` |
| 3 | Unverified Email Bypass (`email_verified: false`) | `/appointments/{id}` | `PERMISSION_DENIED` | `request.auth.token.email_verified == true` |
| 4 | Admin Email Spoofing (`email: "dgdigitalwebteam@gmail.com", email_verified: false`) | `/services/{id}` | `PERMISSION_DENIED` | `isAdmin()` requires `email_verified == true` |
| 5 | Orphaned Reference (`serviceId: "non-existent-service"`) | `/appointments/{id}` | `PERMISSION_DENIED` | `exists(/databases/$(database)/documents/services/$(data.serviceId))` |
| 6 | Terminal State Tampering (client changing `cancelled` -> `confirmed`) | `/appointments/{id}` | `PERMISSION_DENIED` | `existing().status == 'confirmed'` branch gate |
| 7 | Client Price/Duration Tampering (`affectedKeys` includes `priceCents`) | `/appointments/{id}` | `PERMISSION_DENIED` | `affectedKeys().hasOnly(['appointmentDate', 'timeSlot', 'notes', 'updatedAt'])` |
| 8 | Backdated / Forged Timestamp (`createdAt: "2020-01-01"`) | `/appointments/{id}` | `PERMISSION_DENIED` | `data.createdAt == request.time` |
| 9 | ID Poisoning (2KB junk document ID) | `/appointments/{junkId}` | `PERMISSION_DENIED` | `isValidId(appointmentId)` (`<= 128` + regex) |
| 10 | Value Poisoning (2KB string in `notes` or invalid `timeSlot`) | `/appointments/{id}` | `PERMISSION_DENIED` | `isValidAppointment()` size & regex checks |
| 11 | Cross-User PII Scraping (`get /users/{otherUid}` or `list /users`) | `/users/{otherUid}` | `PERMISSION_DENIED` | `isOwner(userId)` + admin-only `list` |
| 12 | Privilege Escalation (user creating `/admins/{selfUid}`) | `/admins/{selfUid}` | `PERMISSION_DENIED` | `allow write: if isAdmin()` |
