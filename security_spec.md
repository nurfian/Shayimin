# StudyKit Security Specification (Phase 0)

## 1. Data Invariants
1. A customer profile (`/users/{userId}`) is strictly readable only by the owning user (`request.auth.uid == userId`) or a verified admin. Role is immutable and restricted to `'customer'`.
2. Admin access (`/admins/{userId}`) can never be granted or modified by client SDK writes; only pre-provisioned entries or the verified bootstrapped admin email (`shayiminnurfian@gmail.com` with `email_verified == true`) hold admin authority.
3. Storefront products (`/products/{productId}`) and site content (`/siteContent/main`) are publicly readable, but writable exclusively by verified admins.
4. Every order (`/orders/{orderId}`) must belong to an authenticated, email-verified user (`incoming().userId == request.auth.uid`), start in `'Menunggu Pembayaran'` / `'Belum Dibayar'`, and enforce server timestamps (`createdAt == request.time`, `updatedAt == request.time`).
5. Every order line item (`/orders/{orderId}/items/{itemId}`) must reference an existing or atomically created parent order (`getAfter`) owned by `request.auth.uid` (or admin).
6. Payment records (`/payments/{paymentId}`) must start in `'Belum Dibayar'` and never allow a customer to self-verify (`status: 'Terverifikasi'`). Only admins may verify or reject payments.
7. Terminal order states (`'Selesai'`, `'Dibatalkan'`) cannot be modified by non-admin users.

## 2. Dirty Dozen Payloads (Must Return PERMISSION_DENIED)
1. **Role Self-Escalation**: Creating `/users/u1` with `{ role: "admin" }`.
2. **PII Blanket Read**: User `u2` executing `get` or `list` on `/users/u1`.
3. **Admin Registry Spoof**: Client writing `/admins/u1` directly.
4. **Unverified Admin Email Spoof**: Request with `token.email == "shayiminnurfian@gmail.com"` and `email_verified == false` writing `/products/p1`.
5. **Customer Self-Verify Order**: Customer updating `/orders/o1` with `{ paymentStatus: "Terverifikasi", status: "Selesai" }`.
6. **Shadow Update / Ghost Field**: Updating `/orders/o1` with `{ paymentProofRef: "123", isVerified: true }`.
7. **ID Poisoning**: Creating `/orders/` with a 200-char ID or invalid characters (`../bad$id`).
8. **Spoofed Order Owner**: User `u1` creating `/orders/o1` with `{ userId: "u2" }`.
9. **Spoofed Timestamp**: Creating `/orders/o1` with client-supplied past/future `createdAt`.
10. **Negative Price / Quantity**: Admin or attacker creating product with `{ price: -5000 }` or order item with `{ quantity: 0 }`.
11. **Post-Terminal Mutation**: Customer updating `/orders/o1` when `existing().status == "Selesai"`.
12. **Blanket List Query**: Unauthenticated or non-admin user executing unbounded `list` on `/orders` without `where('userId', '==', uid)`.
