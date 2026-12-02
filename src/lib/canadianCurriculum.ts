import type {
  CanadianProvince,
  CompetencyLevel,
  CycleType,
  GradeLevel,
} from '../types/school';

export const PORTAL_CAMPUS_IMAGE =
  '/src/assets/images/portal_school_campus_1796247055615.jpg';

export const PROVINCES: { code: CanadianProvince; label: string; systemNote: string }[] = [
  { code: 'QC', label: 'Québec', systemNote: 'Primaire 1re–6e année · Secondaire 1–5 (3 étapes)' },
  { code: 'ON', label: 'Ontario (Écoles francophones)', systemNote: '1re–8e année · 9e–12e année (Secondaire)' },
  { code: 'NB', label: 'Nouveau-Brunswick', systemNote: 'M–8e année · 9e–12e année (Secondaire)' },
  { code: 'BC', label: 'Colombie-Britannique', systemNote: '1re–7e année · 8e–12e année (Secondaire)' },
  { code: 'AB', label: 'Alberta', systemNote: '1re–6e année · 7e–12e année (Secondaire)' },
  { code: 'MB', label: 'Manitoba', systemNote: '1re–8e année · 9e–12e année (Secondaire)' },
];

export const GRADE_LEVELS: GradeLevel[] = [
  '1re année',
  '2e année',
  '3e année',
  '4e année',
  '5e année',
  '6e année',
  'Secondaire 1',
  'Secondaire 2',
  'Secondaire 3',
  'Secondaire 4',
  'Secondaire 5',
];

export const SUBJECTS_BY_CYCLE: Record<CycleType, string[]> = {
  '1re année': [
    'Français (Lecture & écriture)',
    'Mathématiques (Numératie)',
    'Découverte du monde',
    'Éducation physique',
    'Arts plastiques',
  ],
  'Primaire (2e–6e)': [
    'Français',
    'Mathématiques',
    'Sciences et technologie',
    'Univers social',
    'Anglais langue seconde',
    'Arts plastiques',
  ],
  'Secondaire (1–5)': [
    'Français, langue d’enseignement',
    'Mathématiques (CST / SN)',
    'Science et technologie',
    'Histoire et éducation à la citoyenneté',
    'Anglais langue seconde',
    'Éthique et culture',
  ],
};

export function inferCycleFromGradeLevel(gradeLevel: GradeLevel): CycleType {
  if (gradeLevel === '1re année') return '1re année';
  if (gradeLevel.startsWith('Secondaire')) return 'Secondaire (1–5)';
  return 'Primaire (2e–6e)';
}

export function getCanadianLetterGrade(score: number): string {
  if (score < 0) return '—';
  if (score >= 95) return 'A+';
  if (score >= 90) return 'A';
  if (score >= 85) return 'A-';
  if (score >= 80) return 'B+';
  if (score >= 75) return 'B';
  if (score >= 70) return 'B-';
  if (score >= 65) return 'C+';
  if (score >= 60) return 'C';
  if (score >= 50) return 'D';
  return 'E';
}

export function scoreToCompetency(score: number): CompetencyLevel {
  if (score < 0) return 'Non évalué';
  if (score >= 88) return 'Très satisfaisant';
  if (score >= 75) return 'Satisfaisant';
  if (score >= 60) return 'En progression';
  return 'À consolider';
}

export function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}
