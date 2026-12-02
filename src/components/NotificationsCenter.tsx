import { useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarX2,
  Check,
  CheckCheck,
  FileText,
  GraduationCap,
} from 'lucide-react';
import type { SchoolNotification, UserProfile } from '../types/school';

interface NotificationsCenterProps {
  notifications: SchoolNotification[];
  selectedStudentId: string;
  profile: UserProfile | null;
  onMarkRead: (id: string) => Promise<void>;
  onMarkAllRead: () => Promise<void>;
  onUpdatePrefs: (
    updates: Partial<
      Pick<
        UserProfile,
        | 'notifyParentOnSubmit'
        | 'notifyOnGradePublished'
        | 'notifyOnAbsence'
        | 'lowGradeThreshold'
      >
    >,
  ) => Promise<void>;
}

export function NotificationsCenter({
  notifications,
  selectedStudentId,
  profile,
  onMarkRead,
  onMarkAllRead,
  onUpdatePrefs,
}: NotificationsCenterProps) {
  const [recipientFilter, setRecipientFilter] = useState<'tous' | 'parent' | 'eleve'>('tous');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (selectedStudentId !== 'all' && n.studentId !== selectedStudentId) return false;
      if (recipientFilter !== 'tous') {
        if (n.recipientRole !== recipientFilter && n.recipientRole !== 'tous') return false;
      }
      return true;
    });
  }, [notifications, selectedStudentId, recipientFilter]);

  const unreadCount = filtered.filter((n) => !n.isRead).length;

  const getCategoryIcon = (category: SchoolNotification['category']) => {
    switch (category) {
      case 'devoir':
        return <BookOpen className="w-4 h-4 text-sky-700 shrink-0" />;
      case 'note':
        return <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" />;
      case 'absence':
        return <CalendarX2 className="w-4 h-4 text-red-700 shrink-0" />;
      case 'bulletin':
        return <FileText className="w-4 h-4 text-slate-700 shrink-0" />;
    }
  };

  const getCategoryLabel = (category: SchoolNotification['category']) => {
    switch (category) {
      case 'devoir':
        return 'Devoir';
      case 'note':
        return 'Note';
      case 'absence':
        return 'Absence / Retard';
      case 'bulletin':
        return 'Bulletin';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Automated Notification Feed */}
      <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900">
              Centre de notifications automatisées
            </h2>
            <p className="text-sm text-slate-500">
              Alertes instantanées envoyées aux parents et aux élèves en temps réel
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  { id: 'tous', label: 'Tous' },
                  { id: 'parent', label: 'Parents' },
                  { id: 'eleve', label: 'Élèves' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setRecipientFilter(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    recipientFilter === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>Tout marquer lu ({unreadCount})</span>
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Bell className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="font-display text-base font-semibold text-slate-900 mb-1">
              Aucune notification pour ce filtre
            </p>
            <p className="text-sm text-slate-500">
              Les alertes automatiques s’afficheront ici lors de chaque remise, note ou absence.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-200">
            {filtered.map((n) => (
              <li
                key={n.id}
                className={`p-5 transition-colors flex items-start justify-between gap-4 ${
                  n.isRead ? 'bg-white' : 'bg-slate-50/90'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="mt-0.5">{getCategoryIcon(n.category)}</div>
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500 mb-1">
                      {getCategoryLabel(n.category)} · {n.studentName} · Destinataire :{' '}
                      {n.recipientRole === 'tous'
                        ? 'Parent et élève'
                        : n.recipientRole === 'parent'
                          ? 'Parent'
                          : 'Élève'}
                    </p>
                    <p
                      className={`text-sm mb-1 ${
                        n.isRead ? 'font-medium text-slate-700' : 'font-semibold text-slate-900'
                      }`}
                    >
                      {n.title}
                    </p>
                    <p className="text-sm text-slate-600 leading-relaxed">{n.message}</p>
                  </div>
                </div>

                {!n.isRead ? (
                  <button
                    type="button"
                    onClick={() => onMarkRead(n.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-white rounded-md shrink-0 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Lu</span>
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 shrink-0">Consulté</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Automation Rules Panel */}
      <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Règles d’automatisation
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Déclenchement automatique en temps réel dans Firestore
          </p>
        </div>

        <div className="space-y-4 pt-3 border-t border-slate-200">
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-slate-900">
                Confirmation de devoir rendu
              </span>
              <span className="block text-xs text-slate-500">
                Alerter le parent dès qu’un élève remet un devoir
              </span>
            </div>
            <input
              type="checkbox"
              checked={profile?.notifyParentOnSubmit ?? true}
              onChange={(e) => onUpdatePrefs({ notifyParentOnSubmit: e.target.checked })}
              className="mt-1 h-4 w-4 accent-red-700 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-slate-900">
                Publication des notes
              </span>
              <span className="block text-xs text-slate-500">
                Notifier parents et élèves dès qu’une note est publiée
              </span>
            </div>
            <input
              type="checkbox"
              checked={profile?.notifyOnGradePublished ?? true}
              onChange={(e) => onUpdatePrefs({ notifyOnGradePublished: e.target.checked })}
              className="mt-1 h-4 w-4 accent-red-700 rounded cursor-pointer"
            />
          </label>

          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div>
              <span className="block text-sm font-medium text-slate-900">
                Alerte absence ou retard
              </span>
              <span className="block text-xs text-slate-500">
                Envoi immédiat pour toute absence ou retard non justifié
              </span>
            </div>
            <input
              type="checkbox"
              checked={profile?.notifyOnAbsence ?? true}
              onChange={(e) => onUpdatePrefs({ notifyOnAbsence: e.target.checked })}
              className="mt-1 h-4 w-4 accent-red-700 rounded cursor-pointer"
            />
          </label>

          <div className="pt-3 border-t border-slate-200">
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="threshold-slider"
                className="text-sm font-medium text-slate-900"
              >
                Seuil d’alerte de note
              </label>
              <span className="font-mono text-sm font-semibold text-red-700 tabular-nums">
                {profile?.lowGradeThreshold ?? 70} %
              </span>
            </div>
            <input
              id="threshold-slider"
              type="range"
              min={50}
              max={90}
              step={5}
              value={profile?.lowGradeThreshold ?? 70}
              onChange={(e) =>
                onUpdatePrefs({ lowGradeThreshold: Number(e.target.value) })
              }
              className="w-full accent-red-700 cursor-pointer"
            />
            <p className="text-xs text-slate-500 mt-1">
              Signale automatiquement toute évaluation sous ce pourcentage.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
