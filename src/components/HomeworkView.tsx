import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Plus,
  Search,
  Send,
  Trash2,
  X,
} from 'lucide-react';
import {
  getCanadianLetterGrade,
  scoreToCompetency,
  SUBJECTS_BY_CYCLE,
} from '../lib/canadianCurriculum';
import type {
  AssignmentStatus,
  CompetencyLevel,
  CycleType,
  HomeworkAssignment,
  RolePerspective,
  Student,
  TermType,
} from '../types/school';

interface HomeworkViewProps {
  students: Student[];
  selectedStudentId: string;
  assignments: HomeworkAssignment[];
  role: RolePerspective;
  busy: boolean;
  onAddAssignment: (input: {
    student: Student;
    subject: string;
    title: string;
    instructions: string;
    dueDate: string;
    term: TermType;
    weight: number;
  }) => Promise<void>;
  onSubmitHomework: (assignment: HomeworkAssignment, studentNote: string) => Promise<void>;
  onGradeHomework: (
    assignment: HomeworkAssignment,
    grade: number,
    competencyLevel: CompetencyLevel,
    teacherFeedback: string,
  ) => Promise<void>;
  onDeleteAssignment: (assignmentId: string) => Promise<void>;
}

const CYCLE_FILTERS: ('Tous' | CycleType)[] = [
  'Tous',
  '1re année',
  'Primaire (2e–6e)',
  'Secondaire (1–5)',
];

const STATUS_FILTERS: { value: 'tous' | AssignmentStatus; label: string }[] = [
  { value: 'tous', label: 'Tous' },
  { value: 'à_faire', label: 'À faire' },
  { value: 'rendu', label: 'Rendus' },
  { value: 'corrigé', label: 'Corrigés' },
  { value: 'en_retard', label: 'En retard' },
];

export function HomeworkView({
  students,
  selectedStudentId,
  assignments,
  role,
  busy,
  onAddAssignment,
  onSubmitHomework,
  onGradeHomework,
  onDeleteAssignment,
}: HomeworkViewProps) {
  const [cycleFilter, setCycleFilter] = useState<'Tous' | CycleType>('Tous');
  const [statusFilter, setStatusFilter] = useState<'tous' | AssignmentStatus>('tous');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newStudentId, setNewStudentId] = useState(students[0]?.id || '');
  const [newSubject, setNewSubject] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newInstructions, setNewInstructions] = useState('');
  const [newDueDate, setNewDueDate] = useState('2026-12-09');
  const [newTerm, setNewTerm] = useState<TermType>('Étape 1');
  const [newWeight, setNewWeight] = useState(20);

  const [submitTarget, setSubmitTarget] = useState<HomeworkAssignment | null>(null);
  const [studentNote, setStudentNote] = useState('');

  const [gradeTarget, setGradeTarget] = useState<HomeworkAssignment | null>(null);
  const [gradeValue, setGradeValue] = useState(85);
  const [competencyValue, setCompetencyValue] = useState<CompetencyLevel>('Satisfaisant');
  const [teacherFeedback, setTeacherFeedback] = useState('');

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments.filter((a) => {
      if (selectedStudentId !== 'all' && a.studentId !== selectedStudentId) return false;
      if (cycleFilter !== 'Tous' && a.cycle !== cycleFilter) return false;
      if (statusFilter !== 'tous' && a.status !== statusFilter) return false;
      if (q) {
        const hay = `${a.title} ${a.subject} ${a.studentName} ${a.gradeLevel}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [assignments, selectedStudentId, cycleFilter, statusFilter, searchQuery]);

  const activeNewStudent =
    students.find((s) => s.id === newStudentId) ||
    students.find((s) => s.id === selectedStudentId) ||
    students[0];

  const availableSubjects = activeNewStudent
    ? SUBJECTS_BY_CYCLE[activeNewStudent.cycle]
    : SUBJECTS_BY_CYCLE['1re année'];

  const openCreateModal = () => {
    const baseStudent =
      (selectedStudentId !== 'all' && students.find((s) => s.id === selectedStudentId)) ||
      students[0];
    if (baseStudent) {
      setNewStudentId(baseStudent.id);
      setNewSubject(SUBJECTS_BY_CYCLE[baseStudent.cycle][0]);
    }
    setNewTitle('');
    setNewInstructions('');
    setNewDueDate('2026-12-09');
    setNewTerm('Étape 1');
    setNewWeight(20);
    setShowCreateModal(true);
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNewStudent || !newTitle.trim()) return;
    await onAddAssignment({
      student: activeNewStudent,
      subject: newSubject || availableSubjects[0],
      title: newTitle,
      instructions: newInstructions,
      dueDate: newDueDate,
      term: newTerm,
      weight: newWeight,
    });
    setShowCreateModal(false);
  };

  const handleConfirmSubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitTarget) return;
    await onSubmitHomework(submitTarget, studentNote);
    setSubmitTarget(null);
    setStudentNote('');
  };

  const handleConfirmGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gradeTarget) return;
    await onGradeHomework(gradeTarget, gradeValue, competencyValue, teacherFeedback);
    setGradeTarget(null);
    setTeacherFeedback('');
  };

  const renderStatusLabel = (status: AssignmentStatus) => {
    switch (status) {
      case 'corrigé':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Corrigé</span>
          </span>
        );
      case 'rendu':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 whitespace-nowrap">
            <Send className="w-3.5 h-3.5 shrink-0" />
            <span>Rendu</span>
          </span>
        );
      case 'en_retard':
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 whitespace-nowrap">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>En retard</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 whitespace-nowrap">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>À faire</span>
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Cahier de devoirs scolaire
            </h2>
            <p className="text-sm text-slate-500">
              Suivi en temps réel des remises et corrections · 1re année, primaire et secondaire
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher devoir ou matière..."
                className="pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-red-700/20 focus:border-red-700 w-60"
              />
            </div>

            {role === 'enseignant' && students.length > 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Ajouter un devoir</span>
              </button>
            )}
          </div>
        </div>

        {/* Cycle & Status Segmented Filters */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {CYCLE_FILTERS.map((cycle) => (
              <button
                key={cycle}
                type="button"
                onClick={() => setCycleFilter(cycle)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  cycleFilter === cycle
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cycle}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
            {STATUS_FILTERS.map((st) => (
              <button
                key={st.value}
                type="button"
                onClick={() => setStatusFilter(st.value)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === st.value
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Homework Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {filteredAssignments.length === 0 ? (
          <div className="p-12 text-center">
            <p className="font-display text-base font-semibold text-slate-900 mb-1">
              Aucun devoir ne correspond à ces filtres
            </p>
            <p className="text-sm text-slate-500 mb-5">
              Modifiez le cycle scolaire, le statut ou ajoutez un nouveau devoir au cahier.
            </p>
            {role === 'enseignant' && students.length > 0 && (
              <button
                type="button"
                onClick={openCreateModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Créer un premier devoir</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-5">Devoir &amp; Consignes</th>
                  <th className="py-3 px-4">Élève / Niveau</th>
                  <th className="py-3 px-4">Échéance</th>
                  <th className="py-3 px-4">Statut</th>
                  <th className="py-3 px-4 text-right">Note / Pondération</th>
                  <th className="py-3 px-5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {filteredAssignments.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/80 transition-colors align-top">
                    <td className="py-4 px-5 max-w-md">
                      <p className="text-xs text-slate-500 mb-1">
                        {a.subject} · {a.term}
                      </p>
                      <p className="font-medium text-slate-900 mb-1">{a.title}</p>
                      {a.instructions && (
                        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                          {a.instructions}
                        </p>
                      )}
                      {a.studentNote && (
                        <p className="text-xs text-sky-800 mt-1.5">
                          Note de l’élève : {a.studentNote}
                        </p>
                      )}
                      {a.teacherFeedback && (
                        <p className="text-xs text-emerald-800 mt-1.5">
                          Commentaire enseignant : {a.teacherFeedback}
                        </p>
                      )}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      <p className="font-medium text-slate-900">{a.studentName}</p>
                      <p className="text-xs text-slate-500">{a.gradeLevel}</p>
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap font-mono text-xs text-slate-700 tabular-nums">
                      <p>{a.dueDate}</p>
                      {a.submittedAt && (
                        <p className="text-slate-400 mt-1">Remis {a.submittedAt}</p>
                      )}
                    </td>

                    <td className="py-4 px-4 whitespace-nowrap">
                      {renderStatusLabel(a.status)}
                    </td>

                    <td className="py-4 px-4 text-right whitespace-nowrap tabular-nums">
                      {a.grade >= 0 ? (
                        <div>
                          <span className="font-mono font-semibold text-slate-900">
                            {a.grade} %
                          </span>
                          <span className="text-xs text-slate-500 ml-1.5">
                            ({getCanadianLetterGrade(a.grade)})
                          </span>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {a.cycle === '1re année'
                              ? a.competencyLevel
                              : `Poids ${a.weight} %`}
                          </p>
                        </div>
                      ) : (
                        <span className="font-mono text-xs text-slate-400">
                          — · Poids {a.weight} %
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5 text-right whitespace-nowrap">
                      {role === 'enseignant' ? (
                        <div className="inline-flex items-center gap-2">
                          {a.status !== 'corrigé' && (
                            <button
                              type="button"
                              onClick={() => {
                                setGradeTarget(a);
                                setGradeValue(a.grade >= 0 ? a.grade : 88);
                                setCompetencyValue(
                                  a.competencyLevel !== 'Non évalué'
                                    ? a.competencyLevel
                                    : 'Très satisfaisant',
                                );
                                setTeacherFeedback(a.teacherFeedback || '');
                              }}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                            >
                              Noter
                            </button>
                          )}
                          {a.status === 'corrigé' && (
                            <button
                              type="button"
                              onClick={() => {
                                setGradeTarget(a);
                                setGradeValue(a.grade >= 0 ? a.grade : 88);
                                setCompetencyValue(a.competencyLevel);
                                setTeacherFeedback(a.teacherFeedback);
                              }}
                              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-md transition-colors cursor-pointer"
                            >
                              Modifier note
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => onDeleteAssignment(a.id)}
                            className="p-1.5 text-slate-400 hover:text-red-700 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                            title="Effacer ce devoir"
                            aria-label="Effacer ce devoir"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div>
                          {(a.status === 'à_faire' || a.status === 'en_retard') && (
                            <button
                              type="button"
                              onClick={() => {
                                setSubmitTarget(a);
                                setStudentNote('');
                              }}
                              className="px-3 py-1.5 bg-red-700 hover:bg-red-800 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                            >
                              Rendre le devoir
                            </button>
                          )}
                          {a.status === 'rendu' && (
                            <span className="text-xs text-slate-500">En attente de note</span>
                          )}
                          {a.status === 'corrigé' && (
                            <span className="text-xs text-emerald-700 font-medium">
                              Évalué
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Assignment Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Nouveau devoir au cahier
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Élève et niveau
                  </label>
                  <select
                    value={newStudentId}
                    onChange={(e) => {
                      const s = students.find((st) => st.id === e.target.value);
                      setNewStudentId(e.target.value);
                      if (s) setNewSubject(SUBJECTS_BY_CYCLE[s.cycle][0]);
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    {students.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.gradeLevel})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Matière scolaire
                  </label>
                  <select
                    value={newSubject}
                    onChange={(e) => setNewSubject(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    {availableSubjects.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Titre du devoir
                </label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Ex. Lecture p. 18 et fiche de compréhension"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Consignes détaillées
                </label>
                <textarea
                  rows={3}
                  maxLength={1200}
                  value={newInstructions}
                  onChange={(e) => setNewInstructions(e.target.value)}
                  placeholder="Instructions pour l'élève et les parents..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Échéance
                  </label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Étape
                  </label>
                  <select
                    value={newTerm}
                    onChange={(e) => setNewTerm(e.target.value as TermType)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value="Étape 1">Étape 1</option>
                    <option value="Étape 2">Étape 2</option>
                    <option value="Étape 3">Étape 3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Poids (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={newWeight}
                    onChange={(e) => setNewWeight(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 font-mono"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  {busy ? 'Enregistrement...' : 'Publier et notifier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submit Homework Modal */}
      {submitTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Rendre le devoir
              </h3>
              <button
                type="button"
                onClick={() => setSubmitTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm font-medium text-slate-800 mb-1">{submitTarget.title}</p>
            <p className="text-xs text-slate-500 mb-4">
              {submitTarget.studentName} · {submitTarget.subject}
            </p>
            <form onSubmit={handleConfirmSubmission} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Note de remise (élève ou parent)
                </label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={studentNote}
                  onChange={(e) => setStudentNote(e.target.value)}
                  placeholder="Ex. Devoir terminé et vérifié à la maison."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSubmitTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Confirmer la remise
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Grade Homework Modal */}
      {gradeTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Corriger et publier la note
              </h3>
              <button
                type="button"
                onClick={() => setGradeTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm font-medium text-slate-800 mb-1">{gradeTarget.title}</p>
            <p className="text-xs text-slate-500 mb-4">
              {gradeTarget.studentName} · {gradeTarget.gradeLevel}
            </p>
            <form onSubmit={handleConfirmGrade} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Note (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={gradeValue}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setGradeValue(val);
                      setCompetencyValue(scoreToCompetency(val));
                    }}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Compétence (Canada)
                  </label>
                  <select
                    value={competencyValue}
                    onChange={(e) => setCompetencyValue(e.target.value as CompetencyLevel)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                  >
                    <option value="Très satisfaisant">Très satisfaisant</option>
                    <option value="Satisfaisant">Satisfaisant</option>
                    <option value="En progression">En progression</option>
                    <option value="À consolider">À consolider</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Rétroaction pédagogique
                </label>
                <textarea
                  rows={3}
                  maxLength={600}
                  value={teacherFeedback}
                  onChange={(e) => setTeacherFeedback(e.target.value)}
                  placeholder="Observations pour l'élève et les parents..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                />
              </div>
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setGradeTarget(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Publier note et alerter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
