/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification)
 */
export interface DirtyDozenTestCase {
  id: number;
  name: string;
  collection: 'patients' | 'reports';
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  auth: { uid: string; email_verified: boolean } | null;
  docId: string;
  payload?: Record<string, unknown>;
  expectedResult: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_TESTS: DirtyDozenTestCase[] = [
  {
    id: 1,
    name: 'Identity Spoofing on Report Creation',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'attacker_1', email_verified: true },
    docId: 'rep_1',
    payload: { ownerUid: 'victim_1', patientId: 'pat_1' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Orphaned Report Write (Non-existent Patient)',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_2',
    payload: { ownerUid: 'user_1', patientId: 'missing_pat_999' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Cross-Tenant Relational Hijack',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'attacker_1', email_verified: true },
    docId: 'rep_3',
    payload: { ownerUid: 'attacker_1', patientId: 'victim_pat_1' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Unverified Email Write',
    collection: 'patients',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: false },
    docId: 'pat_1',
    payload: { id: 'pat_1', ownerUid: 'user_1', name: 'Test User' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Shadow Field Injection on Create',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_5',
    payload: { id: 'rep_5', ownerUid: 'user_1', isVerifiedAdmin: true },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Shadow Field Injection on Update',
    collection: 'reports',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_1',
    payload: { notes: 'Updated note', ghostKey: 'malicious' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Immortal Field Mutation (ownerUid)',
    collection: 'reports',
    operation: 'update',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_1',
    payload: { ownerUid: 'new_owner_uid' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Client Timestamp Forgery',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_8',
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Path Variable ID Poisoning',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'invalid id with spaces and $pecial!',
    payload: { id: 'invalid id with spaces and $pecial!' },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Denial of Wallet Oversized String',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_10',
    payload: { title: 'A'.repeat(500) },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Array Overflow and Type Poisoning',
    collection: 'reports',
    operation: 'create',
    auth: { uid: 'user_1', email_verified: true },
    docId: 'rep_11',
    payload: { tags: [12345] },
    expectedResult: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unauthorized Cross-User Get Scraping',
    collection: 'reports',
    operation: 'get',
    auth: { uid: 'attacker_1', email_verified: true },
    docId: 'victim_rep_1',
    expectedResult: 'PERMISSION_DENIED',
  },
];
