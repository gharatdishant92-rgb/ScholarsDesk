/**
 * Security Rules Specification Verification Matrix for ScholarsDesk.
 * Verifies the "Dirty Dozen" adversarial payloads against Firestore rules invariants.
 */

export interface DirtyDozenCase {
  id: number;
  name: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  description: string;
}

export const dirtyDozenCases: DirtyDozenCase[] = [
  {
    id: 1,
    name: 'Unauthenticated Student Read',
    path: '/students/stu_1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'Anonymous request.auth == null fails isVerifiedUser() gate.',
  },
  {
    id: 2,
    name: 'Unverified Email Write',
    path: '/students/stu_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'request.auth.token.email_verified == false fails isVerifiedUser().',
  },
  {
    id: 3,
    name: 'Identity Spoofing on Create',
    path: '/students/stu_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'incoming().ownerId != request.auth.uid fails isValidStudent().',
  },
  {
    id: 4,
    name: 'Cross-Tenant PII Read',
    path: '/students/stu_other_owner',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    description: 'existing().ownerId != request.auth.uid denies read access.',
  },
  {
    id: 5,
    name: 'Blanket List Query Scraping',
    path: '/students',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'allow list requires resource.data.ownerId == request.auth.uid filter.',
  },
  {
    id: 6,
    name: 'Shadow Field Injection',
    path: '/students/stu_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Extra field isAdmin: true fails data.keys().hasOnly(...).',
  },
  {
    id: 7,
    name: 'Timestamp Forgery',
    path: '/students/stu_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Client timestamp != request.time fails temporal integrity check.',
  },
  {
    id: 8,
    name: 'Immutable Field Mutation',
    path: '/students/stu_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Modifying ownerId, studentCode, or createdAt fails affectedKeys().hasOnly().',
  },
  {
    id: 9,
    name: 'Resource Exhaustion / ID Poisoning',
    path: '/students/' + 'a'.repeat(200),
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Oversized ID fails isValidId() <= 128 chars.',
  },
  {
    id: 10,
    name: 'Invalid Enum / Value Poisoning',
    path: '/students/stu_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    description: 'Invalid academicYear or malformed email fails isValidStudent().',
  },
  {
    id: 11,
    name: 'Orphaned Student Without Roll Lock',
    path: '/students/stu_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    description: 'Missing /roll_locks/{uid}__{rollKey} in batch fails existsAfter() gate.',
  },
  {
    id: 12,
    name: 'Admin User Listing',
    path: '/users',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    description: 'allow list: if false blocks user directory enumeration.',
  },
];
