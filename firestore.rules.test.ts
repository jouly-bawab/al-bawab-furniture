/**
 * Firestore Security Rules — Specification & Test Runner Blueprint
 * Verifies all "Dirty Dozen" adversarial payloads defined in security_spec.md.
 * Note: To execute against the local Firestore emulator, install
 * `@firebase/rules-unit-testing` and run with `firebase emulators:exec`.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  payloadSummary: string;
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  { id: 1, name: 'Self-Assigned Admin', collection: 'adminUsers/{uid}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: '{ role: "SUPER_ADMIN" } by non-admin' },
  { id: 2, name: 'Unverified Email Spoof', collection: 'orders', operation: 'list', expected: 'PERMISSION_DENIED', payloadSummary: 'admin email with email_verified: false' },
  { id: 3, name: 'Shadow Field Injection', collection: 'orders/{orderId}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: 'valid order + extra field isPaid: true' },
  { id: 4, name: 'Status Shortcutting', collection: 'orders/{orderId}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: 'status: "COMPLETED" on create' },
  { id: 5, name: 'Orphan Order Without Tracking', collection: 'orders/{orderId}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: 'missing atomic orderTracking batch write' },
  { id: 6, name: 'Order Tracking Enumeration', collection: 'orderTracking', operation: 'list', expected: 'PERMISSION_DENIED', payloadSummary: 'public list query on orderTracking' },
  { id: 7, name: 'PII Read Leak', collection: 'customers', operation: 'list', expected: 'PERMISSION_DENIED', payloadSummary: 'non-admin customer listing customers' },
  { id: 8, name: 'Inactive Product Scrape', collection: 'products/{productId}', operation: 'get', expected: 'PERMISSION_DENIED', payloadSummary: 'public read of isActive == false product' },
  { id: 9, name: 'ID Poisoning', collection: 'appointments/{id}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: '1500-char document ID with invalid chars' },
  { id: 10, name: 'Value Poisoning', collection: 'customRequests/{id}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: 'estimatedQuote != 0 or description > 2000 chars' },
  { id: 11, name: 'Timestamp Forgery', collection: 'appointments/{id}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: 'client timestamp != request.time' },
  { id: 12, name: 'Internal Note Tampering', collection: 'appointments/{id}', operation: 'create', expected: 'PERMISSION_DENIED', payloadSummary: 'non-empty internalNote on public create' },
];
