import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck2,
  Lock,
  Plus,
  Printer,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import {
  getCanadianLetterGrade,
  scoreToCompetency,
  SUBJECTS_BY_CYCLE,
} from '../lib/canadianCurriculum';
import type {
  AbsenceRecord,
  BulletinReport,
  CompetencyLevel,
  RolePerspective,
  Student,
  TermType,
} from '../types/school';

interface SecurePortalViewProps {
  initialSection?: 'bulletins' | 'absences';
  students: Student[];
  selectedStudentId: string;
  bulletins: BulletinReport[];
  absences: AbsenceRecord[];
  role: RolePerspective;
  busy: boolean;
  onPublishBulletin: (bulletin: BulletinReport) => Promise<void>;
  onAcknowledgeBulletin: (bulletin: BulletinReport) => Promise<void>;
  onCreateBulletin: (student: Student, term: TermType, schoolYear: string) => Promise<void>;
  onUpdateBulletin: (
    bulletin: BulletinReport,
    updates: Partial<
      Pick<
        BulletinReport,
        'overallAverage' | 'generalComment' | 'subjectSummaries' | 'absencesCount' | 'latesCount'
      >
    >,
  ) => Promise<void>;
  onLogAbsence: (input: {
    student: Student;
    date: string;
    period: string;
    type: 'absence' | 'retard';
    status: 'non_justifiée' | 'justifiée';
    justificationReason: string;
  }) => Promise<void>;
  onDeleteAbsence: (absenceId: string) => Promise<void>;
  onJustifyAbsence: (absence: AbsenceRecord, reason: string) => Promise<void>;
}

export function SecurePortalView({
  initialSection = 'bulletins',
  students,
  selectedStudentId,
  bulletins,
  absences,
  role,
  busy,
  onPublishBulletin,
  onAcknowledgeBulletin,
  onCreateBulletin,
  onUpdateBulletin,
  onLogAbsence,
  onDeleteAbsence,
  onJustifyAbsence,
}: SecurePortalViewProps) {
  const [section, setSection] = useState<'bulletins' | 'absences'>(initialSection);
  const [activeBulletinId, setActiveBulletinId] = useState<string>('');
  const [editingComment, setEditingComment] = useState<string | null>(null);

  // Create bulletin modal
  const [showCreateBulletinModal, setShowCreateBulletinModal] = useState(false);
  const [bulStudentId, setBulStudentId] = useState(students[0]?.id || '');
  const [bulTerm, setBulTerm] = useState<TermType>('Étape 2');
  const [bulYear, setBulYear] = useState('2026-2027');

  // Add subject to bulletin modal
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [subName, setSubName] = useState('');
  const [subScore, setSubScore] = useState(85);
  const [subTeacher, setSubTeacher] = useState('');
  const [subComment, setSubComment] = useState('');

  // Absence modals
  const [showLogAbsenceModal, setShowLogAbsenceModal] = useState(false);
  const [absStudentId, setAbsStudentId] = useState(students[0]?.id || '');
  const [absDate, setAbsDate] = useState('2026-12-02');
  const [absPeriod, setAbsPeriod] = useState('Avant-midi (08h30 – 11h45)');
  const [absType, setAbsType] = useState<'absence' | 'retard'>('absence');
  const [absStatus, setAbsStatus] = useState<'non_justifiée' | 'justifiée'>('non_justifiée');
  const [absReason, setAbsReason] = useState('');

  const [justifyTarget, setJustifyTarget] = useState<AbsenceRecord | null>(null);
  const [justifyText, setJustifyText] = useState('');

  const scopedBulletins = useMemo(() => {
    return bulletins.filter((b) =>
      selectedStudentId === 'all' ? true : b.studentId === selectedStudentId,
    );
  }, [bulletins, selectedStudentId]);

  const activeBulletin =
    scopedBulletins.find((b) => b.id === activeBulletinId) || scopedBulletins[0] || null;

  const scopedAbsences = useMemo(() => {
    return absences.filter((ab) =>
      selectedStudentId === 'all' ? true : ab.studentId === selectedStudentId,
    );
  }, [absences, selectedStudentId]);

  const handleOpenAbsenceModal = () => {
    const baseStudent =
      (selectedStudentId !== 'all' && students.find((s) => s.id === selectedStudentId)) ||
      students[0];
    if (baseStudent) setAbsStudentId(baseStudent.id);
    setAbsDate('2026-12-02');
    setAbsPeriod('Période 1 (08h30 – 09h45)');
    setAbsType('absence');
    setAbsStatus('non_justifiée');
    setAbsReason('');
    setShowLogAbsenceModal(true);
  };

  const handleCreateAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    const stu = students.find((s) => s.id === absStudentId);
    if (!stu) return;
    await onLogAbsence({
      student: stu,
      date: absDate,
      period: absPeriod,
      type: absType,
      status: absStatus,
      justificationReason: absReason,
    });
    setShowLogAbsenceModal(false);
  };

  const handleConfirmJustify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!justifyTarget || !justifyText.trim()) return;
    await onJustifyAbsence(justifyTarget, justifyText);
    setJustifyTarget(null);
    setJustifyText('');
  };

  return (
    <div className="space-y-6">
      {/* Secure Portal Header */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-red-700 mt-0.5 shrink-0" />
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Portail sécurisé — Bulletins officiels et absences
            </h2>
            <p className="text-sm text-slate-500">
              Accès protégé par identité vérifiée · Validation parentale et registre d’assiduité
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setSection('bulletins')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              section === 'bulletins'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bulletins scolaires ({scopedBulletins.length})
          </button>
          <button
            type="button"
            onClick={() => setSection('absences')}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              section === 'absences'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Absences et retards ({scopedAbsences.length})
          </button>
        </div>
      </div>

      {section === 'bulletins' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Bulletin Selector List */}
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden no-print">
            <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-2">
              <h3 className="font-display text-sm font-semibold text-slate-900">
                Dossiers de bulletins
              </h3>
              {role === 'enseignant' && students.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const baseStudent =
                      (selectedStudentId !== 'all' &&
                        students.find((s) => s.id === selectedStudentId)) ||
                      students[0];
                    if (baseStudent) setBulStudentId(baseStudent.id);
                    setShowCreateBulletinModal(true);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Nouveau</span>
                </button>
              )}
            </div>
            {scopedBulletins.length === 0 ? (
              <div className="p-6 text-sm text-slate-500">Aucun bulletin disponible.</div>
            ) : (
              <ul className="divide-y divide-slate-200">
                {scopedBulletins.map((b) => {
                  const selected = activeBulletin?.id === b.id;
                  return (
                    <li key={b.id}>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveBulletinId(b.id);
                          setEditingComment(null);
                        }}
                        className={`w-full text-left px-5 py-4 transition-colors cursor-pointer ${
                          selected ? 'bg-slate-50' : 'hover:bg-slate-50/70'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-medium text-sm text-slate-900">
                            {b.studentName}
                          </span>
                          <span className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                            {b.overallAverage} %
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {b.gradeLevel} · {b.term} ·{' '}
                          {b.status === 'publié' ? 'Publié' : 'Brouillon'}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Official Report Card View */}
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 print-only-full">
            {!activeBulletin ? (
              <div className="py-12 text-center text-sm text-slate-500">
                Sélectionnez un élève pour consulter son bulletin officiel.
              </div>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-slate-200">
                  <div>
                    <p className="text-xs text-slate-500 mb-1">
                      Bulletin scolaire officiel · Année {activeBulletin.schoolYear} ·{' '}
                      {activeBulletin.term}
                    </p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      {activeBulletin.studentName}
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      {activeBulletin.gradeLevel} · {activeBulletin.cycle}
                    </p>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="text-xs text-slate-500 mb-1">Moyenne globale</p>
                    <p className="font-mono text-3xl font-bold text-slate-900">
                      {activeBulletin.overallAverage} %{' '}
                      <span className="text-base font-medium text-red-700">
                        ({getCanadianLetterGrade(activeBulletin.overallAverage)})
                      </span>
                    </p>
                  </div>
                </div>

                {/* Status & Signature Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 text-xs pb-5 border-b border-slate-200">
                  <div className="flex flex-wrap items-center gap-4">
                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        activeBulletin.status === 'publié'
                          ? 'text-emerald-700'
                          : 'text-amber-700'
                      }`}
                    >
                      {activeBulletin.status === 'publié' ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                      <span>
                        Statut :{' '}
                        {activeBulletin.status === 'publié'
                          ? 'Publié officiellement'
                          : 'Brouillon enseignant'}
                      </span>
                    </span>

                    <span className="text-slate-400" aria-hidden="true">
                      ·
                    </span>

                    <span
                      className={`inline-flex items-center gap-1.5 font-medium ${
                        activeBulletin.parentAcknowledged
                          ? 'text-emerald-700'
                          : 'text-slate-600'
                      }`}
                    >
                      <FileCheck2 className="w-4 h-4" />
                      <span>
                        {activeBulletin.parentAcknowledged
                          ? 'Signé par le parent'
                          : 'En attente de signature parentale'}
                      </span>
                    </span>
                  </div>

                  <div className="font-mono text-slate-600 tabular-nums">
                    Absences : {activeBulletin.absencesCount} · Retards :{' '}
                    {activeBulletin.latesCount}
                  </div>
                </div>

                {/* Subject Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                        <th className="py-2.5 pr-4">Matière</th>
                        <th className="py-2.5 px-3">Compétence</th>
                        <th className="py-2.5 px-3">Observation</th>
                        <th className="py-2.5 pl-3 text-right">Note</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 text-sm">
                      {activeBulletin.subjectSummaries.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-slate-500">
                            Aucune matière ajoutée à ce bulletin pour le moment.
                          </td>
                        </tr>
                      ) : (
                        activeBulletin.subjectSummaries.map((sub, idx) => (
                          <tr key={`${sub.subject}_${idx}`} className="align-top">
                            <td className="py-3.5 pr-4">
                              <p className="font-medium text-slate-900">{sub.subject}</p>
                              <p className="text-xs text-slate-500">{sub.teacherName}</p>
                            </td>
                            <td className="py-3.5 px-3 whitespace-nowrap text-xs text-slate-700">
                              {sub.competency}
                            </td>
                            <td className="py-3.5 px-3 text-xs text-slate-600 leading-relaxed max-w-xs">
                              {sub.comment}
                            </td>
                            <td className="py-3.5 pl-3 text-right whitespace-nowrap font-mono font-semibold text-slate-900 tabular-nums">
                              {sub.average} %
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                {role === 'enseignant' && activeBulletin.subjectSummaries.length < 12 && (
                  <div className="no-print">
                    <button
                      type="button"
                      onClick={() => {
                        const list = SUBJECTS_BY_CYCLE[activeBulletin.cycle];
                        setSubName(list[0]);
                        setSubScore(85);
                        setSubTeacher('');
                        setSubComment('');
                        setShowAddSubjectModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700 hover:underline cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter une matière au bulletin</span>
                    </button>
                  </div>
                )}

                {/* General Observation */}
                <div className="pt-5 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-display text-sm font-semibold text-slate-900">
                      Commentaire général de l’enseignant titulaire
                    </h4>
                    {role === 'enseignant' && editingComment === null && (
                      <button
                        type="button"
                        onClick={() => setEditingComment(activeBulletin.generalComment)}
                        className="text-xs font-medium text-red-700 hover:underline no-print cursor-pointer"
                      >
                        Modifier
                      </button>
                    )}
                  </div>

                  {editingComment !== null ? (
                    <div className="space-y-3 no-print">
                      <textarea
                        rows={3}
                        maxLength={800}
                        value={editingComment}
                        onChange={(e) => setEditingComment(e.target.value)}
                        className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900"
                      />
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingComment(null)}
                          className="px-3 py-1.5 text-xs text-slate-600 cursor-pointer"
                        >
                          Annuler
                        </button>
                        <button
                          type="button"
                          disabled={busy}
                          onClick={async () => {
                            await onUpdateBulletin(activeBulletin, {
                              generalComment: editingComment,
                            });
                            setEditingComment(null);
                          }}
                          className="px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-md cursor-pointer"
                        >
                          Enregistrer
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {activeBulletin.generalComment}
                    </p>
                  )}
                </div>

                {/* Actions Footer */}
                <div className="pt-5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 no-print">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-sm font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    <Printer className="w-4 h-4" />
                    <span>Imprimer le bulletin</span>
                  </button>

                  <div className="flex items-center gap-3">
                    {role === 'enseignant' && activeBulletin.status === 'brouillon' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => onPublishBulletin(activeBulletin)}
                        className="px-4 py-2 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Publier officiellement et notifier
                      </button>
                    )}

                    {role === 'parent' &&
                      activeBulletin.status === 'publié' &&
                      !activeBulletin.parentAcknowledged && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => onAcknowledgeBulletin(activeBulletin)}
                          className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
                        >
                          Signer et accuser réception
                        </button>
                      )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Absences & Tardiness Section */
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Registre des absences et retards
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Toute saisie déclenche une notification automatisée au parent et à l’élève
              </p>
            </div>

            {role === 'enseignant' && students.length > 0 && (
              <button
                type="button"
                onClick={handleOpenAbsenceModal}
                className="inline-flex items-center gap-2 px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-medium rounded-lg transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Signaler absence / retard</span>
              </button>
            )}
          </div>

          {scopedAbsences.length === 0 ? (
            <div className="p-12 text-center text-sm text-slate-500">
              Aucune absence ni retard enregistré pour cette sélection.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                    <th className="py-3 px-5">Date &amp; Période</th>
                    <th className="py-3 px-4">Élève / Niveau</th>
                    <th className="py-3 px-4">Type</th>
                    <th className="py-3 px-4">Statut &amp; Motif</th>
                    <th className="py-3 px-5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-sm">
                  {scopedAbsences.map((ab) => (
                    <tr key={ab.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-5 whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {ab.date}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{ab.period}</p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <p className="font-medium text-slate-900">{ab.studentName}</p>
                        <p className="text-xs text-slate-500">{ab.gradeLevel}</p>
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap text-xs font-medium text-slate-700">
                        {ab.type === 'absence' ? 'Absence' : 'Retard'}
                      </td>
                      <td className="py-4 px-4">
                        {ab.status === 'justifiée' ? (
                          <div>
                            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                              <span>Justifiée</span>
                            </span>
                            {ab.justificationReason && (
                              <p className="text-xs text-slate-600 mt-1">
                                {ab.justificationReason}
                              </p>
                            )}
                          </div>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>Non justifiée</span>
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {ab.status === 'non_justifiée' &&
                          (role === 'parent' || role === 'enseignant') ? (
                            <button
                              type="button"
                              onClick={() => {
                                setJustifyTarget(ab);
                                setJustifyText('');
                              }}
                              className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors cursor-pointer"
                            >
                              Justifier
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">
                              Consigné par {ab.recordedBy}
                            </span>
                          )}
                          {role === 'enseignant' && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => onDeleteAbsence(ab.id)}
                              className="p-1.5 text-slate-400 hover:text-red-700 rounded-md hover:bg-red-50 transition-colors cursor-pointer"
                              title="Effacer"
                              aria-label="Effacer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Log Absence Modal */}
      {showLogAbsenceModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Enregistrer une absence ou un retard
              </h3>
              <button
                type="button"
                onClick={() => setShowLogAbsenceModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateAbsence} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Élève</label>
                <select
                  value={absStudentId}
                  onChange={(e) => setAbsStudentId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    required
                    value={absDate}
                    onChange={(e) => setAbsDate(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                  <select
                    value={absType}
                    onChange={(e) => setAbsType(e.target.value as 'absence' | 'retard')}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="absence">Absence</option>
                    <option value="retard">Retard</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Période ou bloc horaire
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={absPeriod}
                  onChange={(e) => setAbsPeriod(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Statut</label>
                <select
                  value={absStatus}
                  onChange={(e) =>
                    setAbsStatus(e.target.value as 'non_justifiée' | 'justifiée')
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  <option value="non_justifiée">Non justifiée (alerte parentale)</option>
                  <option value="justifiée">Justifiée</option>
                </select>
              </div>
              {absStatus === 'justifiée' && (
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Motif
                  </label>
                  <input
                    type="text"
                    maxLength={400}
                    value={absReason}
                    onChange={(e) => setAbsReason(e.target.value)}
                    placeholder="Ex. Billet médical"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              )}
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowLogAbsenceModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Enregistrer et alerter
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Parent Justification Modal */}
      {justifyTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Justification parentale
              </h3>
              <button
                type="button"
                onClick={() => setJustifyTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm font-medium text-slate-800 mb-1">
              {justifyTarget.studentName} · {justifyTarget.date}
            </p>
            <p className="text-xs text-slate-500 mb-4">{justifyTarget.period}</p>
            <form onSubmit={handleConfirmJustify} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Motif officiel de l’absence ou du retard
                </label>
                <textarea
                  rows={3}
                  required
                  maxLength={400}
                  value={justifyText}
                  onChange={(e) => setJustifyText(e.target.value)}
                  placeholder="Ex. Rendez-vous dentaire, transport scolaire retardé..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setJustifyTarget(null)}
                  className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Valider la justification
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Subject to Bulletin Modal */}
      {showAddSubjectModal && activeBulletin && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Ajouter une matière au bulletin
              </h3>
              <button
                type="button"
                onClick={() => setShowAddSubjectModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const safeScore = Math.min(100, Math.max(0, Math.round(subScore)));
                const comp: CompetencyLevel = scoreToCompetency(safeScore);
                const nextList = [
                  ...activeBulletin.subjectSummaries,
                  {
                    subject: subName.trim() || 'Matière',
                    average: safeScore,
                    competency: comp,
                    teacherName: subTeacher.trim() || 'Enseignant(e)',
                    comment: subComment.trim() || 'Évaluation de l’étape en cours.',
                  },
                ];
                const nextAvg = Math.round(
                  nextList.reduce((acc, s) => acc + s.average, 0) / nextList.length,
                );
                await onUpdateBulletin(activeBulletin, {
                  subjectSummaries: nextList,
                  overallAverage: nextAvg,
                });
                setShowAddSubjectModal(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Matière</label>
                <select
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {SUBJECTS_BY_CYCLE[activeBulletin.cycle].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Moyenne (%)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    required
                    value={subScore}
                    onChange={(e) => setSubScore(Number(e.target.value))}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Enseignant(e)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    value={subTeacher}
                    onChange={(e) => setSubTeacher(e.target.value)}
                    placeholder="Nom de l'enseignant"
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Observation
                </label>
                <textarea
                  rows={2}
                  maxLength={300}
                  value={subComment}
                  onChange={(e) => setSubComment(e.target.value)}
                  placeholder="Observation pédagogique..."
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddSubjectModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Ajouter au bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create New Term Bulletin Modal */}
      {showCreateBulletinModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Ouvrir un bulletin d’étape
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateBulletinModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const stu = students.find((s) => s.id === bulStudentId);
                if (!stu) return;
                await onCreateBulletin(stu, bulTerm, bulYear);
                setShowCreateBulletinModal(false);
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Élève</label>
                <select
                  value={bulStudentId}
                  onChange={(e) => setBulStudentId(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Étape</label>
                  <select
                    value={bulTerm}
                    onChange={(e) => setBulTerm(e.target.value as TermType)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    <option value="Étape 1">Étape 1</option>
                    <option value="Étape 2">Étape 2</option>
                    <option value="Étape 3">Étape 3</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Année scolaire
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={20}
                    value={bulYear}
                    onChange={(e) => setBulYear(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg font-mono"
                  />
                </div>
              </div>
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreateBulletinModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Créer le bulletin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
