import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Download,
  Loader2,
  Lock,
  LogOut,
  Search,
  Trash2,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { makeSafeId } from '../lib/canadianCurriculum';
import { GrandWorkbookView } from './GrandWorkbookView';
import {
  TR_PLUS_CATALOG,
  triggerWorkbookFileDownload,
  type DigitalWorkbook,
  type TrPlusAgeGroup,
  type TrPlusDownloadRecord,
} from './workbooksCatalog';

interface TrPlusAppProps {
  user: User | null;
  authReady: boolean;
  signingOut: boolean;
  errorBanner: string | null;
  onSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSwitchToNordScolaire: () => void;
}

const AGE_FILTERS: ('Tous' | TrPlusAgeGroup)[] = [
  'Tous',
  '1re année',
  'Primaire (2e–6e)',
  'Secondaire (1–5)',
  'Tous âges (18+)',
];

export function TrPlusApp({
  user,
  authReady,
  signingOut,
  errorBanner,
  onSignIn,
  onSignOut,
  onSwitchToNordScolaire,
}: TrPlusAppProps) {
  const [activeView, setActiveView] = useState<'catalogue' | 'downloads'>('catalogue');
  const [ageFilter, setAgeFilter] = useState<'Tous' | TrPlusAgeGroup>('Tous');
  const [searchQuery, setSearchQuery] = useState('');
  const [openedWorkbook, setOpenedWorkbook] = useState<DigitalWorkbook | null>(null);
  const [downloads, setDownloads] = useState<TrPlusDownloadRecord[]>([]);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authPromptMessage, setAuthPromptMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!authReady || !user) {
      setDownloads([]);
      return;
    }

    const q = query(
      collection(db, 'trplus_downloads'),
      where('ownerUid', '==', user.uid),
    );

    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d) => d.data() as TrPlusDownloadRecord);
        rows.sort((a, b) => b.id.localeCompare(a.id));
        setDownloads(rows);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, 'trplus_downloads'),
    );

    return () => unsub();
  }, [authReady, user]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TR_PLUS_CATALOG.filter((wb) => {
      if (ageFilter !== 'Tous' && wb.ageGroup !== ageFilter) return false;
      if (q) {
        const hay = `${wb.title} ${wb.subject} ${wb.ageGroup} ${wb.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [ageFilter, searchQuery]);

  const handleLoginClick = async () => {
    setSigningIn(true);
    setAuthPromptMessage(null);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  const handleDownloadWorkbook = async (
    wb: DigitalWorkbook,
    answersMap: Record<string, string> = {},
    freeNotes = '',
  ) => {
    if (!user) {
      setAuthPromptMessage(
        `Un compte vérifié est obligatoire pour télécharger « ${wb.title} ».`,
      );
      return;
    }

    setAuthPromptMessage(null);
    setDownloadingId(wb.id);
    try {
      const accountLabel = user.displayName || user.email || 'Compte tr+';
      triggerWorkbookFileDownload(wb, accountLabel, answersMap, freeNotes);

      const id = makeSafeId('trd');
      await setDoc(doc(db, 'trplus_downloads', id), {
        id,
        ownerUid: user.uid,
        workbookId: wb.id,
        title: wb.title.slice(0, 160),
        ageGroup: wb.ageGroup,
        subject: wb.subject.slice(0, 80),
        format: 'HTML Interactif',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'trplus_downloads');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDeleteDownload = async (downloadId: string) => {
    try {
      await deleteDoc(doc(db, 'trplus_downloads', downloadId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `trplus_downloads/${downloadId}`);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <div className="h-5 w-24 bg-slate-200 rounded animate-pulse" />
          <div className="h-4 w-64 bg-slate-100 rounded animate-pulse" />
          <div className="h-10 w-full bg-slate-100 rounded-lg animate-pulse" />
        </div>
      </div>
    );
  }

  if (signingOut) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-sm bg-white border border-slate-200 rounded-xl p-8 text-center">
          <Loader2 className="w-7 h-7 text-blue-700 animate-spin mx-auto mb-4" />
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
            Déconnexion de tr+
          </h2>
          <p className="text-sm text-slate-500">Fermeture sécurisée de votre compte...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract for tr+ */}
      <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-30 no-print">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => {
              setOpenedWorkbook(null);
              setActiveView('catalogue');
              setAgeFilter('Tous');
            }}
            className="font-display text-2xl font-extrabold tracking-tight text-blue-700 whitespace-nowrap shrink-0 cursor-pointer"
          >
            tr+
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <button
              type="button"
              onClick={() => {
                setOpenedWorkbook(null);
                setActiveView('catalogue');
                setAgeFilter('Tous');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !openedWorkbook && activeView === 'catalogue' && ageFilter === 'Tous'
                  ? 'text-slate-900 underline underline-offset-4'
                  : ''
              }`}
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenedWorkbook(null);
                setActiveView('catalogue');
                setAgeFilter('1re année');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !openedWorkbook && activeView === 'catalogue' && ageFilter === '1re année'
                  ? 'text-slate-900 underline underline-offset-4'
                  : ''
              }`}
            >
              1re année
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenedWorkbook(null);
                setActiveView('catalogue');
                setAgeFilter('Secondaire (1–5)');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !openedWorkbook && activeView === 'catalogue' && ageFilter === 'Secondaire (1–5)'
                  ? 'text-slate-900 underline underline-offset-4'
                  : ''
              }`}
            >
              Secondaire
            </button>
            <button
              type="button"
              onClick={() => {
                setOpenedWorkbook(null);
                setActiveView('downloads');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !openedWorkbook && activeView === 'downloads'
                  ? 'text-slate-900 underline underline-offset-4'
                  : ''
              }`}
            >
              Mes téléchargements ({downloads.length})
            </button>
          </nav>

          <div className="shrink-0">
            {user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-2 px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Déconnexion</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={handleLoginClick}
                className="px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Connexion...' : 'Créer / Ouvrir compte'}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Secondary Workspace Bar */}
      <div className="bg-slate-900 text-slate-200 border-b border-slate-800 no-print">
        <div className="max-w-[1320px] mx-auto px-6 py-2.5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <button
            type="button"
            onClick={onSwitchToNordScolaire}
            className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Revenir à NordScolaire</span>
          </button>

          <div>
            {user ? (
              <span>
                Compte vérifié : <strong className="text-white">{user.email}</strong> ·
                Téléchargement illimité activé
              </span>
            ) : (
              <span>
                Compte requis pour télécharger les cahiers numériques tr+
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Quick Tabs */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 no-print">
        <button
          type="button"
          onClick={() => {
            setOpenedWorkbook(null);
            setActiveView('catalogue');
          }}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg text-center cursor-pointer ${
            !openedWorkbook && activeView === 'catalogue'
              ? 'bg-blue-700 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Catalogue ({TR_PLUS_CATALOG.length})
        </button>
        <button
          type="button"
          onClick={() => {
            setOpenedWorkbook(null);
            setActiveView('downloads');
          }}
          className={`flex-1 py-1.5 text-xs font-medium rounded-lg text-center cursor-pointer ${
            !openedWorkbook && activeView === 'downloads'
              ? 'bg-blue-700 text-white'
              : 'bg-slate-100 text-slate-700'
          }`}
        >
          Téléchargements ({downloads.length})
        </button>
      </div>

      {(errorBanner || authPromptMessage) && (
        <div className="max-w-[1320px] w-full mx-auto px-6 pt-6 no-print">
          <div className="bg-white border border-red-200 rounded-xl px-5 py-4 flex items-center justify-between gap-4 text-sm text-red-700">
            <span>{authPromptMessage || errorBanner}</span>
            {!user && (
              <button
                type="button"
                onClick={handleLoginClick}
                className="px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-lg whitespace-nowrap cursor-pointer"
              >
                Connexion compte
              </button>
            )}
          </div>
        </div>
      )}

      {openedWorkbook ? (
        <GrandWorkbookView
          workbook={openedWorkbook}
          userUid={user?.uid || null}
          downloading={downloadingId === openedWorkbook.id}
          onBack={() => setOpenedWorkbook(null)}
          onDownload={handleDownloadWorkbook}
        />
      ) : (
        <main className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-8 sm:py-10 space-y-8 no-print">
          {/* Hero / Account Gate */}
          <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-blue-700 mb-2">
                Bibliothèque numérique tr+ · 1re année, primaire, secondaire et tous âges
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight [text-wrap:balance] mb-2">
                {TR_PLUS_CATALOG.length} grands cahiers numériques complets et interactifs
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-5">
                Ouvrez directement un grand cahier ligné pour lire les leçons, écrire vos réponses
                et consulter les corrigés, ou connectez-vous pour le télécharger sur votre appareil.
              </p>
              <button
                type="button"
                onClick={() => setOpenedWorkbook(TR_PLUS_CATALOG[0])}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>Ouvrir le grand cahier ligné universel</span>
              </button>
            </div>

            <div className="shrink-0">
              {!user ? (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 max-w-sm">
                  <div className="flex items-center gap-2 text-slate-900 font-display font-semibold text-sm mb-1.5">
                    <Lock className="w-4 h-4 text-blue-700 shrink-0" />
                    <span>Compte requis pour télécharger</span>
                  </div>
                  <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                    Connectez-vous avec votre compte Google pour télécharger n’importe quel grand
                    cahier numérique avec vos réponses et le conserver dans votre historique.
                  </p>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={handleLoginClick}
                    className="w-full px-4 py-2.5 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
                  >
                    {signingIn ? 'Connexion en cours...' : 'Se connecter avec Google'}
                  </button>
                </div>
              ) : (
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                  <div className="flex items-center gap-2 text-emerald-700 text-xs font-semibold mb-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                    <span>Compte tr+ actif</span>
                  </div>
                  <p className="text-sm font-medium text-slate-900 mb-3">
                    {user.displayName || user.email}
                  </p>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveView(activeView === 'catalogue' ? 'downloads' : 'catalogue')
                    }
                    className="w-full px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                  >
                    {activeView === 'catalogue'
                      ? `Voir mes téléchargements (${downloads.length})`
                      : 'Retour au catalogue complet'}
                  </button>
                </div>
              )}
            </div>
          </section>

        {activeView === 'catalogue' ? (
          <section className="space-y-6">
            {/* Filters & Search */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                {AGE_FILTERS.map((group) => (
                  <button
                    key={group}
                    type="button"
                    onClick={() => setAgeFilter(group)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      ageFilter === group
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {group}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Rechercher un cahier ou matière..."
                  className="pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg w-64 text-slate-900"
                />
              </div>
            </div>

            {/* Workbooks Grid */}
            {filteredCatalog.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-sm text-slate-500">
                Aucun cahier ne correspond à votre recherche.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredCatalog.map((wb) => (
                  <article
                    key={wb.id}
                    className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
                  >
                    <div>
                      <p className="text-xs text-slate-500 mb-2 tabular-nums">
                        {wb.ageGroup} · {wb.ageRangeLabel} · {wb.pagesCount} pages
                      </p>
                      <h2 className="font-display text-base font-semibold text-slate-900 mb-2 leading-snug">
                        {wb.title}
                      </h2>
                      <p className="text-xs font-medium text-blue-700 mb-2">{wb.subject}</p>
                      <p className="text-sm text-slate-600 leading-relaxed mb-5">
                        {wb.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setOpenedWorkbook(wb)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Ouvrir le cahier</span>
                      </button>

                      <button
                        type="button"
                        disabled={downloadingId === wb.id}
                        onClick={() => handleDownloadWorkbook(wb)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {user ? (
                          <Download className="w-3.5 h-3.5" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {downloadingId === wb.id
                            ? 'Préparation...'
                            : user
                              ? 'Télécharger'
                              : 'Compte requis'}
                        </span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        ) : (
          /* Downloads History View */
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900">
                  Mes cahiers numériques téléchargés
                </h2>
                <p className="text-sm text-slate-500">
                  Historique synchronisé à votre compte tr+
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveView('catalogue')}
                className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-lg cursor-pointer"
              >
                Parcourir les cahiers
              </button>
            </div>

            {!user ? (
              <div className="p-12 text-center">
                <Lock className="w-8 h-8 text-blue-700 mx-auto mb-3" />
                <p className="font-display text-base font-semibold text-slate-900 mb-1">
                  Connexion requise
                </p>
                <p className="text-sm text-slate-500 mb-5">
                  Connectez-vous à votre compte pour consulter vos cahiers téléchargés.
                </p>
                <button
                  type="button"
                  onClick={handleLoginClick}
                  className="px-4 py-2 bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Se connecter avec Google
                </button>
              </div>
            ) : downloads.length === 0 ? (
              <div className="p-12 text-center">
                <BookOpen className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="font-display text-base font-semibold text-slate-900 mb-1">
                  Aucun cahier téléchargé pour l’instant
                </p>
                <p className="text-sm text-slate-500">
                  Sélectionnez un cahier dans le catalogue pour le télécharger sur votre appareil.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                      <th className="py-3 px-6">Cahier numérique</th>
                      <th className="py-3 px-4">Âge / Cycle</th>
                      <th className="py-3 px-4">Matière</th>
                      <th className="py-3 px-4">Format</th>
                      <th className="py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-sm">
                    {downloads.map((d) => {
                      const sourceWb = TR_PLUS_CATALOG.find((w) => w.id === d.workbookId);
                      return (
                        <tr key={d.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-4 px-6 font-medium text-slate-900">{d.title}</td>
                          <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                            {d.ageGroup}
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                            {d.subject}
                          </td>
                          <td className="py-4 px-4 text-xs text-slate-600 whitespace-nowrap">
                            {d.format}
                          </td>
                          <td className="py-4 px-6 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-2">
                              {sourceWb && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    triggerWorkbookFileDownload(
                                      sourceWb,
                                      user.displayName || user.email || 'Compte tr+',
                                    )
                                  }
                                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-700 hover:bg-blue-800 text-white text-xs font-medium rounded-md cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>Re-télécharger</span>
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDeleteDownload(d.id)}
                                className="p-1.5 text-slate-400 hover:text-red-700 rounded-md hover:bg-red-50 cursor-pointer"
                                title="Retirer"
                                aria-label="Retirer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}
      </main>
      )}
    </div>
  );
}
