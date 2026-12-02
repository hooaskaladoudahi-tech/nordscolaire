import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Printer,
  RotateCcw,
} from 'lucide-react';
import {
  exerciseStorageKey,
  type DigitalWorkbook,
} from './workbooksCatalog';

interface GrandWorkbookViewProps {
  workbook: DigitalWorkbook;
  userUid: string | null;
  downloading: boolean;
  onBack: () => void;
  onDownload: (
    workbook: DigitalWorkbook,
    answersMap: Record<string, string>,
    freeNotes: string,
  ) => Promise<void>;
}

interface StoredNotebookState {
  answers: Record<string, string>;
  freeNotes: string;
}

export function GrandWorkbookView({
  workbook,
  userUid,
  downloading,
  onBack,
  onDownload,
}: GrandWorkbookViewProps) {
  const storageKey = `trplus_notebook_${userUid || 'guest'}_${workbook.id}`;

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [freeNotes, setFreeNotes] = useState('');
  const [activePageIndex, setActivePageIndex] = useState(0); // 0..chapters.length - 1, and chapters.length = Feuille libre
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});
  const [showAllAnswers, setShowAllAnswers] = useState(false);

  // Hydrate saved notebook state from localStorage whenever workbook or user changes
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as StoredNotebookState;
        setAnswers(parsed.answers || {});
        setFreeNotes(parsed.freeNotes || '');
      } else {
        setAnswers({});
        setFreeNotes('');
      }
    } catch {
      setAnswers({});
      setFreeNotes('');
    }
    setActivePageIndex(0);
    setRevealedKeys({});
    setShowAllAnswers(false);
  }, [storageKey]);

  // Persist changes locally immediately
  useEffect(() => {
    try {
      const payload: StoredNotebookState = { answers, freeNotes };
      window.localStorage.setItem(storageKey, JSON.stringify(payload));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [answers, freeNotes, storageKey]);

  const totalPages = workbook.chapters.length + 1; // +1 for Feuille lignée libre
  const isNotesPage = activePageIndex === workbook.chapters.length;
  const currentChapter = !isNotesPage ? workbook.chapters[activePageIndex] : null;

  const { totalExercises, completedExercises } = useMemo(() => {
    let total = 0;
    let done = 0;
    workbook.chapters.forEach((ch, cIdx) => {
      ch.exercises.forEach((_ex, eIdx) => {
        total += 1;
        const val = answers[exerciseStorageKey(cIdx, eIdx)];
        if (val && val.trim().length > 0) done += 1;
      });
    });
    return { totalExercises: total, completedExercises: done };
  }, [workbook, answers]);

  const updateAnswer = (chapterIdx: number, exerciseIdx: number, value: string) => {
    const key = exerciseStorageKey(chapterIdx, exerciseIdx);
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const toggleKey = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleResetWorkbook = () => {
    setAnswers({});
    setFreeNotes('');
    setRevealedKeys({});
  };

  return (
    <div className="flex-1 max-w-[1320px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Top Workbook Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Catalogue</span>
          </button>

          <div className="min-w-0">
            <p className="text-xs text-slate-500 truncate">
              {workbook.ageGroup} · {workbook.subject} · {workbook.pagesCount} pages
            </p>
            <h1 className="font-display text-base sm:text-lg font-bold text-slate-900 truncate">
              {workbook.title}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowAllAnswers((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {showAllAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showAllAnswers ? 'Masquer corrigés' : 'Voir les corrigés'}</span>
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimer / PDF</span>
          </button>

          <button
            type="button"
            disabled={downloading}
            onClick={() => onDownload(workbook, answers, freeNotes)}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-700 hover:bg-blue-800 disabled:opacity-60 text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap cursor-pointer"
          >
            {userUid ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
            <span>
              {downloading
                ? 'Téléchargement...'
                : userUid
                  ? 'Télécharger le grand cahier'
                  : 'Compte requis pour télécharger'}
            </span>
          </button>
        </div>
      </div>

      {/* Main 2-Zone Grand Workbook Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Navigation Index */}
        <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-5 lg:sticky lg:top-20 no-print">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-600 mb-2">
              <span className="font-semibold text-slate-900">Progression du cahier</span>
              <span className="font-mono tabular-nums font-medium">
                {completedExercises} / {totalExercises}
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-700 transition-all"
                style={{
                  width:
                    totalExercises > 0
                      ? `${Math.round((completedExercises / totalExercises) * 100)}%`
                      : '0%',
                }}
              />
            </div>
          </div>

          <nav aria-label="Sommaire du cahier" className="space-y-1.5">
            <p className="text-xs font-semibold text-slate-500 px-2 mb-2">
              Pages et chapitres
            </p>
            {workbook.chapters.map((ch, idx) => {
              const chapterDoneCount = ch.exercises.filter((_ex, eIdx) => {
                const v = answers[exerciseStorageKey(idx, eIdx)];
                return v && v.trim().length > 0;
              }).length;
              const isCurrent = activePageIndex === idx;

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePageIndex(idx)}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-start justify-between gap-2 cursor-pointer ${
                    isCurrent
                      ? 'bg-blue-700 text-white font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="line-clamp-2 leading-snug">{ch.title}</span>
                  <span
                    className={`font-mono tabular-nums shrink-0 ${
                      isCurrent ? 'text-blue-100' : 'text-slate-400'
                    }`}
                  >
                    {chapterDoneCount}/{ch.exercises.length}
                  </span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setActivePageIndex(workbook.chapters.length)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                isNotesPage
                  ? 'bg-blue-700 text-white font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 shrink-0" />
                <span>Feuille lignée libre</span>
              </span>
              {freeNotes.trim().length > 0 && (
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${
                    isNotesPage ? 'text-blue-100' : 'text-emerald-600'
                  }`}
                />
              )}
            </button>
          </nav>

          <div className="pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={handleResetWorkbook}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-medium rounded-lg transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Effacer mes réponses</span>
            </button>
          </div>
        </aside>

        {/* Right Full-Scale Notebook Sheet */}
        <div className="lg:col-span-9 space-y-6 print-only-full">
          {/* Interactive Page View (Screen) */}
          <article className="bg-white border border-slate-200 rounded-xl p-6 sm:p-10 lg:p-12 min-h-[700px] flex flex-col justify-between no-print">
            <div>
              {/* Sheet Header */}
              <div className="pb-6 border-b border-slate-200 flex flex-wrap items-baseline justify-between gap-3 mb-8">
                <div>
                  <p className="text-xs font-medium text-blue-700 mb-1">
                    {workbook.subject} · {workbook.ageGroup} ({workbook.ageRangeLabel})
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
                    {isNotesPage ? 'Feuille lignée libre — Notes et rédaction' : currentChapter?.title}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1.5">
                    {isNotesPage
                      ? 'Écrivez librement vos notes, brouillons, exercices supplémentaires ou résumés.'
                      : currentChapter?.summary}
                  </p>
                </div>

                <span className="font-mono text-xs text-slate-500 tabular-nums shrink-0">
                  Page {activePageIndex + 1} sur {totalPages}
                </span>
              </div>

              {isNotesPage ? (
                <div className="space-y-3">
                  <label
                    htmlFor="grand-workbook-free-notes"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Cahier ligné grand format (sauvegarde automatique dans votre navigateur)
                  </label>
                  <textarea
                    id="grand-workbook-free-notes"
                    value={freeNotes}
                    onChange={(e) => setFreeNotes(e.target.value)}
                    placeholder="Commencez à écrire vos notes, devoirs, formules ou rédactions sur cette grande feuille..."
                    rows={16}
                    className="w-full min-h-[512px] px-5 py-2 text-base text-slate-900 bg-white border border-slate-200 rounded-xl notebook-lines focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 resize-y"
                  />
                </div>
              ) : (
                currentChapter && (
                  <div className="space-y-8">
                    {currentChapter.lessonNote && (
                      <div className="bg-slate-50 border border-slate-200 rounded-xl p-5">
                        <p className="text-xs font-semibold text-blue-700 mb-1 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 shrink-0" />
                          <span>À retenir</span>
                        </p>
                        <p className="text-sm text-slate-800 leading-relaxed">
                          {currentChapter.lessonNote}
                        </p>
                      </div>
                    )}

                    <ol className="space-y-8">
                      {currentChapter.exercises.map((ex, eIdx) => {
                        const key = exerciseStorageKey(activePageIndex, eIdx);
                        const value = answers[key] || '';
                        const isKeyVisible = showAllAnswers || !!revealedKeys[key];

                        return (
                          <li
                            key={key}
                            className="pb-8 border-b border-slate-200 last:border-b-0 last:pb-0 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <p className="text-base font-semibold text-slate-900 leading-snug">
                                <span className="font-mono text-blue-700 mr-2 tabular-nums">
                                  {eIdx + 1}.
                                </span>
                                {ex.prompt}
                              </p>
                              {value.trim().length > 0 && (
                                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 shrink-0">
                                  <CheckCircle2 className="w-4 h-4" />
                                  <span>Répondu</span>
                                </span>
                              )}
                            </div>

                            {ex.hint && (
                              <p className="text-xs text-slate-500">Indice : {ex.hint}</p>
                            )}

                            {ex.choices && ex.choices.length > 0 && (
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                                {ex.choices.map((choice) => {
                                  const selected = value === choice;
                                  return (
                                    <button
                                      key={choice}
                                      type="button"
                                      onClick={() => updateAnswer(activePageIndex, eIdx, choice)}
                                      className={`text-left px-4 py-2.5 rounded-lg border text-sm transition-colors cursor-pointer ${
                                        selected
                                          ? 'bg-blue-50 border-blue-700 text-blue-900 font-semibold'
                                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                                      }`}
                                    >
                                      {choice}
                                    </button>
                                  );
                                })}
                              </div>
                            )}

                            <textarea
                              value={value}
                              onChange={(e) =>
                                updateAnswer(activePageIndex, eIdx, e.target.value)
                              }
                              placeholder="Écrivez votre réponse ou démarche ici..."
                              rows={3}
                              className="w-full min-h-[128px] px-4 py-1 text-sm text-slate-900 bg-white border border-slate-200 rounded-lg notebook-lines focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 resize-y"
                            />

                            {ex.answerKey && (
                              <div className="pt-1">
                                <button
                                  type="button"
                                  onClick={() => toggleKey(key)}
                                  className="text-xs font-medium text-blue-700 hover:underline cursor-pointer"
                                >
                                  {isKeyVisible ? 'Masquer le corrigé' : 'Vérifier avec le corrigé'}
                                </button>
                                {isKeyVisible && (
                                  <div className="mt-2 bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-sm text-slate-800">
                                    <strong className="text-slate-900">Corrigé : </strong>
                                    {ex.answerKey}
                                  </div>
                                )}
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>
                )
              )}
            </div>

            {/* Bottom Page Pagination */}
            <div className="pt-6 mt-10 border-t border-slate-200 flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={activePageIndex === 0}
                onClick={() => setActivePageIndex((i) => Math.max(0, i - 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-slate-800 text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Page précédente</span>
              </button>

              <span className="text-xs text-slate-500 font-mono tabular-nums">
                {activePageIndex + 1} / {totalPages}
              </span>

              <button
                type="button"
                disabled={activePageIndex === totalPages - 1}
                onClick={() => setActivePageIndex((i) => Math.min(totalPages - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
              >
                <span>Page suivante</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </article>

          {/* Complete Print Layout (Only visible when printing) */}
          <div className="hidden print:block space-y-8">
            <header className="pb-4 border-b-2 border-slate-900">
              <p className="text-xs font-bold text-blue-700">tr+ Grand cahier numérique</p>
              <h1 className="text-2xl font-bold text-slate-900 mt-1">{workbook.title}</h1>
              <p className="text-xs text-slate-600 mt-1">
                {workbook.ageGroup} ({workbook.ageRangeLabel}) · {workbook.subject} ·{' '}
                {workbook.pagesCount} pages
              </p>
            </header>

            {workbook.chapters.map((ch, cIdx) => (
              <section key={cIdx} className="pt-4 border-t border-slate-200 space-y-4">
                <h2 className="text-lg font-bold text-slate-900">{ch.title}</h2>
                <p className="text-xs text-slate-600">{ch.summary}</p>
                {ch.lessonNote && (
                  <p className="text-xs bg-slate-50 p-3 border border-slate-200 rounded">
                    <strong>À retenir :</strong> {ch.lessonNote}
                  </p>
                )}
                <ol className="list-decimal pl-5 space-y-4 text-sm">
                  {ch.exercises.map((ex, eIdx) => {
                    const saved = answers[exerciseStorageKey(cIdx, eIdx)] || '';
                    return (
                      <li key={eIdx}>
                        <p className="font-semibold">{ex.prompt}</p>
                        {saved ? (
                          <p className="mt-1 p-2 border border-slate-200 rounded whitespace-pre-wrap">
                            {saved}
                          </p>
                        ) : (
                          <div className="mt-2 space-y-4">
                            <div className="h-5 border-b border-dashed border-slate-300" />
                            <div className="h-5 border-b border-dashed border-slate-300" />
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            ))}

            <section className="pt-4 border-t border-slate-200 space-y-3">
              <h2 className="text-lg font-bold text-slate-900">Feuille lignée libre</h2>
              {freeNotes.trim() ? (
                <p className="text-sm whitespace-pre-wrap">{freeNotes}</p>
              ) : (
                <div className="space-y-5">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-5 border-b border-dashed border-slate-300" />
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
