import {
  AlertCircle,
  ArrowRight,
  Bell,
  BookOpen,
  CalendarX2,
  CheckCircle2,
  Clock,
  FileCheck2,
  Send,
} from 'lucide-react';
import { getCanadianLetterGrade } from '../lib/canadianCurriculum';
import type {
  AbsenceRecord,
  BulletinReport,
  HomeworkAssignment,
  SchoolNotification,
  Student,
} from '../types/school';

export type WorkspaceTab =
  | 'overview'
  | 'homework'
  | 'grades'
  | 'notifications'
  | 'bulletins'
  | 'absences';

interface DashboardHomeProps {
  students: Student[];
  selectedStudentId: string;
  assignments: HomeworkAssignment[];
  bulletins: BulletinReport[];
  absences: AbsenceRecord[];
  notifications: SchoolNotification[];
  onNavigate: (tab: WorkspaceTab) => void;
}

export function DashboardHome({
  students,
  selectedStudentId,
  assignments,
  bulletins,
  absences,
  notifications,
  onNavigate,
}: DashboardHomeProps) {
  const scopedAssignments = assignments.filter((a) =>
    selectedStudentId === 'all' ? true : a.studentId === selectedStudentId,
  );
  const scopedAbsences = absences.filter((ab) =>
    selectedStudentId === 'all' ? true : ab.studentId === selectedStudentId,
  );
  const scopedNotifications = notifications.filter((n) =>
    selectedStudentId === 'all' ? true : n.studentId === selectedStudentId,
  );
  const scopedBulletins = bulletins.filter((b) =>
    selectedStudentId === 'all' ? true : b.studentId === selectedStudentId,
  );

  const graded = scopedAssignments.filter((a) => a.status === 'corrigé' && a.grade >= 0);
  const overallAvg =
    graded.length > 0
      ? Math.round(
          (graded.reduce((acc, a) => acc + a.grade * (a.weight || 1), 0) /
            graded.reduce((acc, a) => acc + (a.weight || 1), 0)) *
            10,
        ) / 10
      : null;

  const submittedOrGraded = scopedAssignments.filter(
    (a) => a.status === 'rendu' || a.status === 'corrigé',
  ).length;
  const pendingOrLate = scopedAssignments.filter(
    (a) => a.status === 'à_faire' || a.status === 'en_retard',
  );
  const unjustifiedCount = scopedAbsences.filter(
    (ab) => ab.status === 'non_justifiée',
  ).length;
  const unreadNotifs = scopedNotifications.filter((n) => !n.isRead);

  return (
    <div className="space-y-6">
      {/* 4-Column KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 mb-2">Moyenne en direct</p>
          <div className="flex items-baseline gap-2.5 tabular-nums">
            <span className="font-mono text-2xl font-bold text-slate-900">
              {overallAvg !== null ? `${overallAvg} %` : '—'}
            </span>
            {overallAvg !== null && (
              <span className="font-mono text-sm font-semibold text-red-700">
                {getCanadianLetterGrade(overallAvg)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Basé sur {graded.length} évaluation(s) corrigée(s)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 mb-2">Devoirs rendus</p>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {submittedOrGraded} / {scopedAssignments.length}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {pendingOrLate.length} devoir(s) à compléter ou en retard
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Alertes parents &amp; élèves
          </p>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {unreadNotifs.length}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {scopedNotifications.length} notification(s) au journal
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 mb-2">
            Absences à justifier
          </p>
          <div className="font-mono text-2xl font-bold text-slate-900 tabular-nums">
            {unjustifiedCount}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            {scopedBulletins.filter((b) => b.status === 'publié').length} bulletin(s)
            publié(s)
          </p>
        </div>
      </section>

      {/* Main Split: Homework Priorities + Automated Notifications */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-red-700 shrink-0" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Cahier de devoirs — Suivi immédiat
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('homework')}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline whitespace-nowrap cursor-pointer"
            >
              <span>Tout ouvrir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {scopedAssignments.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Aucun devoir enregistré.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {scopedAssignments.slice(0, 5).map((a) => (
                <li
                  key={a.id}
                  className="px-6 py-4 flex items-start justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 mb-1">
                      {a.studentName} · {a.gradeLevel} · {a.subject}
                    </p>
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {a.title}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    {a.status === 'corrigé' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 font-mono tabular-nums">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{a.grade} %</span>
                      </span>
                    )}
                    {a.status === 'rendu' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-sky-700">
                        <Send className="w-3.5 h-3.5" />
                        <span>Rendu</span>
                      </span>
                    )}
                    {a.status === 'à_faire' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
                        <Clock className="w-3.5 h-3.5" />
                        <span>À faire</span>
                      </span>
                    )}
                    {a.status === 'en_retard' && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-700">
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>En retard</span>
                      </span>
                    )}
                    <p className="font-mono text-xs text-slate-400 mt-0.5 tabular-nums">
                      Éch. {a.dueDate}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-red-700 shrink-0" />
              <h2 className="font-display text-base font-semibold text-slate-900">
                Dernières alertes automatisées
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('notifications')}
              className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline whitespace-nowrap cursor-pointer"
            >
              <span>Gérer</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {scopedNotifications.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Aucune notification récente.
            </div>
          ) : (
            <ul className="divide-y divide-slate-200">
              {scopedNotifications.slice(0, 4).map((n) => (
                <li key={n.id} className="px-6 py-4">
                  <p className="text-xs text-slate-500 mb-1">
                    {n.studentName} ·{' '}
                    {n.recipientRole === 'tous'
                      ? 'Parents et élèves'
                      : n.recipientRole === 'parent'
                        ? 'Parents'
                        : 'Élèves'}
                  </p>
                  <p
                    className={`text-sm mb-1 ${
                      n.isRead ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'
                    }`}
                  >
                    {n.title}
                  </p>
                  <p className="text-xs text-slate-600 line-clamp-2">{n.message}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Portal Quick Links (Bulletins & Absences + Cohort Summary) */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <FileCheck2 className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Portail des bulletins scolaires
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                {scopedBulletins.length} bulletin(s) couvrant 1re année, primaire et
                secondaire.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('bulletins')}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-900 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Consulter
          </button>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 flex items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <CalendarX2 className="w-5 h-5 text-slate-700 mt-0.5 shrink-0" />
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Gestion des absences et retards
              </h3>
              <p className="text-sm text-slate-600 mt-0.5">
                {unjustifiedCount} entrée(s) en attente de justification parentale sur{' '}
                {students.length} élève(s).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('absences')}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-900 text-xs font-medium rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ouvrir registre
          </button>
        </div>
      </section>
    </div>
  );
}
