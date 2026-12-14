/**
 * Phase 0 Security Verification Suite (Dirty Dozen Invariants)
 * Validates that every schema boundary and security rule constraint matches firebase-blueprint.json.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  operation: 'create' | 'update' | 'get' | 'list' | 'delete';
  path: string;
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unverified Email Spoofing',
    operation: 'create',
    path: '/articles/art-1',
    auth: {
      uid: 'spoof-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: false,
    },
    payload: { title: 'Spoofed Article', status: 'published' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow / Ghost Field Injection',
    operation: 'create',
    path: '/articles/art-2',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { title: 'Valid Title', isVerified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Author UID Impersonation',
    operation: 'create',
    path: '/articles/art-3',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { authorUid: 'other-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Backdated Client Timestamp',
    operation: 'create',
    path: '/articles/art-4',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { createdAt: '2020-01-01T00:00:00Z' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Immutable Field Tampering on Update',
    operation: 'update',
    path: '/articles/art-5',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { authorUid: 'hijacked-uid' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Resource Poisoning (Oversized Body > 25000 chars)',
    operation: 'create',
    path: '/articles/art-6',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { bodyText: 'x'.repeat(25001) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Path Variable ID Poisoning',
    operation: 'create',
    path: '/articles/invalid$id!with*badchars',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { title: 'Invalid ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Draft Article Scraping via Unscoped List',
    operation: 'list',
    path: '/articles',
    auth: null,
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Appointment PII Leak by Non-Admin User',
    operation: 'get',
    path: '/appointments/apt-1',
    auth: {
      uid: 'random-user',
      email: 'visitor@example.com',
      email_verified: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Appointment State Shortcutting on Create',
    operation: 'create',
    path: '/appointments/apt-2',
    auth: null,
    payload: { status: 'confirmed' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Self-Assigned Admin Privilege Escalation',
    operation: 'create',
    path: '/admins/attacker-uid',
    auth: {
      uid: 'attacker-uid',
      email: 'attacker@example.com',
      email_verified: true,
    },
    payload: { role: 'admin', email: 'attacker@example.com' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Unbounded Array & Value Poisoning on Site Settings',
    operation: 'update',
    path: '/siteSettings/blog',
    auth: {
      uid: 'admin-uid',
      email: 'dr.bertinrodriguezmorales@gmail.com',
      email_verified: true,
    },
    payload: { hiddenDefaultIds: [123] },
    expected: 'PERMISSION_DENIED',
  },
];
