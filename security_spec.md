# Security Specification — منجرة البواب (Al-Bawab Furniture)

## 1. Data Invariants

1. **Admin Authority**: Privileged mutations (`products`, `categories`, `storeSettings`, `adminUsers`, status updates on `orders`/`appointments`/`customRequests`, reads of PII) require `email_verified == true` and either the bootstrapped verified owner account or an existing document in `adminUsers/{uid}`. Client-supplied roles are never trusted.
2. **Active Catalog Boundary**: Public users can only `get` or `list` products where `isActive == true`. Draft/inactive inventory is visible only to admins.
3. **Order Integrity & Atomic Tracking**: Every newly created `order` MUST start in status `NEW`, use `paymentMethod == 'COD'`, use `currency == 'JOD'`, stamp `createdAt == request.time`, and atomically create a matching PII-free `orderTracking/{sha256}` projection inside the same batch (`existsAfter`).
4. **Immutable Order Snapshots**: `orderItems` freeze product names, SKU, unit prices, dimensions, and selected colors at purchase time, and require the referenced `orderId` to exist after the batch commits.
5. **PII Isolation**: Guest checkout cannot `get` or `list` `orders`, `customers`, `orderItems`, `appointments`, or `customRequests`. Order tracking reads ONLY from `orderTracking/{sha256}` (exact 64-char hex hash of `orderNumber::normalizedPhone`), which stores zero name, phone, or street address.
6. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time` on creation/update; `createdAt` is immutable on update.
7. **Strict Schema Enforcement**: Every write validates required/allowed keys (`hasAll` + `hasOnly`), types, numeric bounds, array max sizes, string max lengths, and ID regex patterns.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Self-Assigned Admin**: Authenticated non-admin sends `SET /adminUsers/{ownUid}` with `{ role: "SUPER_ADMIN", email: "user@example.com" }` → `PERMISSION_DENIED`.
2. **Unverified Email Spoof**: Caller with matching admin email string but `email_verified: false` tries `LIST /orders` → `PERMISSION_DENIED`.
3. **Shadow Field Injection**: Guest submits `CREATE /orders/ord_1` with valid fields plus `isPaid: true` → `PERMISSION_DENIED` (`hasOnly` rejection).
4. **Status Shortcutting on Create**: Guest submits `CREATE /orders/ord_2` with `status: "COMPLETED"` → `PERMISSION_DENIED`.
5. **Orphan Order Without Tracking Doc**: Guest submits `CREATE /orders/ord_3` without writing `/orderTracking/{hash}` in the same batch → `PERMISSION_DENIED` (`existsAfter` check).
6. **Order Tracking Enumeration**: Unauthenticated caller runs `LIST /orderTracking` → `PERMISSION_DENIED`.
7. **PII Read Leak**: Ordinary signed-in customer runs `LIST /customers` or `GET /orders/other_order` → `PERMISSION_DENIED`.
8. **Inactive Product Scrape**: Public caller runs `GET /products/draft_1` where `isActive == false` or `LIST /products` without `where('isActive', '==', true)` → `PERMISSION_DENIED`.
9. **ID Poisoning**: Attacker writes to `/appointments/` with a 1,500-char document ID containing special characters → `PERMISSION_DENIED` (`isValidId` check).
10. **Value Poisoning on Create**: Guest creates `/customRequests/req_1` with `description` exceeding 2,000 chars or `estimatedQuote: 100` → `PERMISSION_DENIED`.
11. **Timestamp Forgery**: Caller submits `CREATE /appointments/apt_1` with client-forged `createdAt: "2020-01-01T00:00:00Z"` → `PERMISSION_DENIED` (`createdAt == request.time`).
12. **Customer Note Tampering**: Public caller creates `/appointments/apt_2` with pre-filled `internalNote: "Approved free visit"` and `status: "CONFIRMED"` → `PERMISSION_DENIED`.
