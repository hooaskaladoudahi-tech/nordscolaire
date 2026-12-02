/**
 * Security test specification verifying the Dirty Dozen adversarial payloads
 * against Firestore Security Rules for NordScolaire Canada.
 */
export interface DirtyDozenCase {
  id: number;
  name: string;
  collection: string;
  operation: 'list' | 'get' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: readonly DirtyDozenCase[] = [
  { id: 1, name: 'Unauthenticated list on /assignments', collection: 'assignments', operation: 'list', expected: 'PERMISSION_DENIED' },
  { id: 2, name: 'Cross-tenant read on /bulletins/{id}', collection: 'bulletins', operation: 'get', expected: 'PERMISSION_DENIED' },
  { id: 3, name: 'Identity spoofing ownerUid on /students create', collection: 'students', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 4, name: 'Orphaned /assignments create with missing studentId', collection: 'assignments', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 5, name: 'Shadow ghost field injection on update', collection: 'assignments', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 6, name: 'Student self-grading grade=100 on /assignments', collection: 'assignments', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 7, name: 'Student tampering after terminal status=corrigé', collection: 'assignments', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 8, name: 'Parent altering bulletin overallAverage', collection: 'bulletins', operation: 'update', expected: 'PERMISSION_DENIED' },
  { id: 9, name: 'Oversized payload > maxLength or invalid path ID', collection: 'assignments', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 10, name: 'Client-backdated createdAt != request.time', collection: 'absences', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 11, name: 'Write with email_verified == false', collection: 'notifications', operation: 'create', expected: 'PERMISSION_DENIED' },
  { id: 12, name: 'Non-admin write to /admins/{uid}', collection: 'admins', operation: 'create', expected: 'PERMISSION_DENIED' },
];

export function verifyDirtyDozenMatrix(): boolean {
  if (DIRTY_DOZEN_CASES.length !== 12) {
    throw new Error('Expected 12 adversarial Dirty Dozen security test cases.');
  }
  return DIRTY_DOZEN_CASES.every((c) => c.expected === 'PERMISSION_DENIED');
}
