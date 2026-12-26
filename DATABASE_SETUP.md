# Database Setup & Security Documentation

Database: **Firebase Cloud Firestore (Enterprise Edition)**  
Schema Blueprint: `firebase-blueprint.json`  
Security Rules: `firestore.rules`  
Rules Specification: `security_spec.md`

---

## Collections (10 Total)

| Collection Path | Purpose | Public Access | Admin Access |
| :--- | :--- | :--- | :--- |
| `/categories/{categoryId}` | 7 furniture categories | `get`, `list` | Full CRUD |
| `/products/{productId}` | Products priced in JOD | `get`, `list` (`isActive == true` only) | Full CRUD |
| `/customers/{customerId}` | Isolated customer PII records | `create` only (validated) | Full CRUD |
| `/orders/{orderId}` | Customer orders (status starts `NEW`, `COD`, `JOD`) | `create` only (atomic with `orderTracking`) | Full CRUD |
| `/orderItems/{itemId}` | Immutable snapshot of purchased line items | `create` only (batch-linked to `orderId`) | Full CRUD |
| `/orderTracking/{trackingId}` | PII-free tracking projection keyed by `SHA-256(orderNumber::phone)` | `get` by exact 64-hex hash only (`list` denied) | Full CRUD |
| `/appointments/{appointmentId}` | Workshop visits & measurement bookings | `create` only (`status == NEW`, empty `internalNote`) | Full CRUD |
| `/customRequests/{requestId}` | Custom furniture fabrication inquiries | `create` only (`status == NEW`, quote `0`) | Full CRUD |
| `/adminUsers/{uid}` | Authorized admin UID registry | Self `get` only | Full CRUD |
| `/storeSettings/{settingId}` | Store contact, delivery rates & hero copy (`public`) | `get` on `public` doc | Full CRUD |

---

## Privacy-Safe Guest Order Tracking

To allow customers to track orders using **Order Number + Phone Number** *without* exposing customer names, phone numbers, or addresses to public queries:

1. Checkout computes `trackingId = SHA-256(UPPER(orderNumber) + "::" + normalizedJordanPhone)`.
2. Checkout writes both `/orders/{orderId}` and `/orderTracking/{trackingId}` atomically in one `writeBatch`.
3. `firestore.rules` enforces `existsAfter()` so neither orphan orders nor orphan tracking docs can be created.
4. `/orderTracking` contains **only** `orderNumber`, `status`, `city`, `itemCount`, `total`, `currency`, `statusHistory`, and timestamps—and forbids `list` queries completely.
5. When an admin updates an order status in the Admin Dashboard, both `/orders/{id}` and `/orderTracking/{trackingId}` update atomically.

---

## Deploying Security Rules

Using Firebase CLI:
```bash
firebase deploy --only firestore:rules
```
Inside Google AI Studio, rules are already deployed automatically during build.

> **Security Recommendation**: Before sharing your application publicly, review `firestore.rules`, test edge cases in the Firebase Console Rules Playground, and consider enabling Firebase App Check and Storage rules if direct file uploads are used in production.
