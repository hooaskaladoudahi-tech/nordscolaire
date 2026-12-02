export type RolePerspective = 'enseignant' | 'parent' | 'eleve';

export type CanadianProvince = 'QC' | 'ON' | 'NB' | 'BC' | 'AB' | 'MB';

export type GradeLevel =
  | '1re année'
  | '2e année'
  | '3e année'
  | '4e année'
  | '5e année'
  | '6e année'
  | 'Secondaire 1'
  | 'Secondaire 2'
  | 'Secondaire 3'
  | 'Secondaire 4'
  | 'Secondaire 5';

export type CycleType = '1re année' | 'Primaire (2e–6e)' | 'Secondaire (1–5)';

export type TermType = 'Étape 1' | 'Étape 2' | 'Étape 3';

export type AssignmentStatus = 'à_faire' | 'rendu' | 'corrigé' | 'en_retard';

export type CompetencyLevel =
  | 'Non évalué'
  | 'Très satisfaisant'
  | 'Satisfaisant'
  | 'En progression'
  | 'À consolider';

export type AvatarKey = 'grade1' | 'grade4' | 'secondary' | 'monogram';

export interface UserProfile {
  uid: string;
  displayName: string;
  activeRole: RolePerspective;
  province: CanadianProvince;
  notifyParentOnSubmit: boolean;
  notifyOnGradePublished: boolean;
  notifyOnAbsence: boolean;
  lowGradeThreshold: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Student {
  id: string;
  ownerUid: string;
  parentUid: string;
  studentUid: string;
  fullName: string;
  gradeLevel: GradeLevel;
  cycle: CycleType;
  schoolName: string;
  province: CanadianProvince;
  homeroomTeacher: string;
  avatarKey: AvatarKey;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface HomeworkAssignment {
  id: string;
  ownerUid: string;
  parentUid: string;
  studentUid: string;
  studentId: string;
  studentName: string;
  gradeLevel: string;
  cycle: CycleType;
  subject: string;
  title: string;
  instructions: string;
  dueDate: string;
  term: TermType;
  weight: number;
  status: AssignmentStatus;
  submittedAt: string;
  studentNote: string;
  grade: number; // -1 when ungraded, 0..100 when graded
  competencyLevel: CompetencyLevel;
  teacherFeedback: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SubjectSummary {
  subject: string;
  average: number;
  competency: CompetencyLevel;
  teacherName: string;
  comment: string;
}

export interface BulletinReport {
  id: string;
  ownerUid: string;
  parentUid: string;
  studentUid: string;
  studentId: string;
  studentName: string;
  gradeLevel: string;
  cycle: CycleType;
  schoolYear: string;
  term: TermType;
  overallAverage: number;
  status: 'brouillon' | 'publié';
  parentAcknowledged: boolean;
  generalComment: string;
  subjectSummaries: SubjectSummary[];
  absencesCount: number;
  latesCount: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AbsenceRecord {
  id: string;
  ownerUid: string;
  parentUid: string;
  studentUid: string;
  studentId: string;
  studentName: string;
  gradeLevel: string;
  date: string;
  period: string;
  type: 'absence' | 'retard';
  status: 'non_justifiée' | 'justifiée';
  justificationReason: string;
  recordedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SchoolNotification {
  id: string;
  ownerUid: string;
  parentUid: string;
  studentUid: string;
  studentId: string;
  studentName: string;
  recipientRole: 'parent' | 'eleve' | 'tous';
  category: 'devoir' | 'note' | 'absence' | 'bulletin';
  title: string;
  message: string;
  isRead: boolean;
  automated: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}
