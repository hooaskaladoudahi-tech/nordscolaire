import { useMemo, useState } from 'react';
import { Award, BookMarked, CheckCircle2, TrendingUp } from 'lucide-react';
import { getCanadianLetterGrade, scoreToCompetency } from '../lib/canadianCurriculum';
import type { HomeworkAssignment, Student, TermType } from '../types/school';

interface GradesOverviewProps {
  students: Student[];
  selectedStudentId: string;
  assignments: HomeworkAssignment[];
}

export function GradesOverview({
  students,
  selectedStudentId,
  assignments,
}: GradesOverviewProps) {
  const [selectedTerm, setSelectedTerm] = useState<'Toutes' | TermType>('Toutes');

  const scopedAssignments = useMemo(() => {
    return assignments.filter((a) => {
      if (selectedStudentId !== 'all' && a.studentId !== selectedStudentId) return false;
      if (selectedTerm !== 'Toutes' && a.term !== selectedTerm) return false;
      return true;
    });
  }, [assignments, selectedStudentId, selectedTerm]);

  const gradedAssignments = useMemo(
    () => scopedAssignments.filter((a) => a.status === 'corrigé' && a.grade >= 0),
    [scopedAssignments],
  );

  const weightedAverage = useMemo(() => {
    if (gradedAssignments.length === 0) return null;
    const totalWeight = gradedAssignments.reduce((acc, a) => acc + (a.weight || 1), 0);
    const weightedSum = gradedAssignments.reduce(
      (acc, a) => acc + a.grade * (a.weight || 1),
      0,
    );
    return Math.round((weightedSum / totalWeight) * 10) / 10;
  }, [gradedAssignments]);

  const subjectBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { subject: string; totalWeighted: number; totalWeight: number; count: number; cycle: string }
    >();
    for (const a of gradedAssignments) {
      const prev = map.get(a.subject) || {
        subject: a.subject,
        totalWeighted: 0,
        totalWeight: 0,
        count: 0,
        cycle: a.cycle,
      };
      const w = a.weight || 1;
      prev.totalWeighted += a.grade * w;
      prev.totalWeight += w;
      prev.count += 1;
      map.set(a.subject, prev);
    }
    return Array.from(map.values()).map((item) => {
      const avg = Math.round((item.totalWeighted / item.totalWeight) * 10) / 10;
      return {
        subject: item.subject,
        average: avg,
        letter: getCanadianLetterGrade(avg),
        competency: scoreToCompetency(avg),
        count: item.count,
        cycle: item.cycle,
      };
    });
  }, [gradedAssignments]);

  const cycleAverages = useMemo(() => {
    const cycles = ['1re année', 'Primaire (2e–6e)', 'Secondaire (1–5)'] as const;
    return cycles.map((cycle) => {
      const items = gradedAssignments.filter((a) => a.cycle === cycle);
      const stuCount = students.filter((s) => s.cycle === cycle).length;
      if (items.length === 0) {
        return { cycle, average: null, gradedCount: 0, stuCount };
      }
      const sum = items.reduce((acc, a) => acc + a.grade, 0);
      return {
        cycle,
        average: Math.round((sum / items.length) * 10) / 10,
        gradedCount: items.length,
        stuCount,
      };
    });
  }, [gradedAssignments, students]);

  return (
    <div className="space-y-6">
      {/* Header & Term Selector */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Suivi en temps réel des notes et compétences
          </h2>
          <p className="text-sm text-slate-500">
            Moyennes pondérées canadiennes (%), cotes littérales et progression 1re année
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {(['Toutes', 'Étape 1', 'Étape 2', 'Étape 3'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setSelectedTerm(t)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTerm === t
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Top Metrics + Cycle Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-slate-500 mb-2">
              Moyenne générale pondérée
            </p>
            <div className="flex items-baseline gap-3">
              <span className="font-mono text-4xl font-semibold text-slate-900 tabular-nums">
                {weightedAverage !== null ? `${weightedAverage} %` : '—'}
              </span>
              {weightedAverage !== null && (
                <span className="font-mono text-lg font-medium text-red-700">
                  {getCanadianLetterGrade(weightedAverage)}
                </span>
              )}
            </div>
            <p className="text-sm text-slate-600 mt-2">
              {weightedAverage !== null
                ? `Niveau global : ${scoreToCompetency(weightedAverage)}`
                : 'Aucune évaluation corrigée pour cette sélection.'}
            </p>
          </div>

          <div className="pt-5 mt-6 border-t border-slate-200 space-y-3">
            {cycleAverages.map((c) => (
              <div key={c.cycle} className="flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  {c.cycle} ({c.stuCount} él.)
                </span>
                <span className="font-mono font-medium text-slate-900 tabular-nums">
                  {c.average !== null ? `${c.average} %` : '—'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* SVG Bar Visualization by Subject */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900">
                Rendement par matière scolaire
              </h3>
              <p className="text-xs text-slate-500">
                Seuil de réussite canadien : 60 % · Ligne de maîtrise : 80 %
              </p>
            </div>
            <TrendingUp className="w-5 h-5 text-slate-400" />
          </div>

          {subjectBreakdown.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              Les graphiques apparaîtront automatiquement dès qu’un devoir sera noté.
            </div>
          ) : (
            <div className="space-y-4">
              {subjectBreakdown.map((item) => {
                const barWidth = Math.max(4, Math.min(100, item.average));
                const isBelowPass = item.average < 60;
                const isStrong = item.average >= 85;
                return (
                  <div key={item.subject} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm gap-4">
                      <span className="font-medium text-slate-800 truncate">
                        {item.subject}
                      </span>
                      <div className="flex items-center gap-3 shrink-0 tabular-nums font-mono text-xs">
                        <span className="text-slate-500">{item.competency}</span>
                        <span className="font-semibold text-slate-900">
                          {item.average} % ({item.letter})
                        </span>
                      </div>
                    </div>

                    <div className="w-full h-2.5 bg-slate-100 rounded-sm overflow-hidden relative">
                      <div
                        className="absolute top-0 bottom-0 w-px bg-slate-300 z-10"
                        style={{ left: '60%' }}
                        title="Seuil 60 %"
                      />
                      <div
                        className={`h-full transition-all duration-300 ${
                          isBelowPass
                            ? 'bg-red-700'
                            : isStrong
                              ? 'bg-emerald-700'
                              : 'bg-slate-800'
                        }`}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Detailed Evaluations Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Award className="w-4 h-4 text-slate-500" />
            <h3 className="font-display text-base font-semibold text-slate-900">
              Journal des notes corrigées
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {gradedAssignments.length} évaluation(s)
          </span>
        </div>

        {gradedAssignments.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Aucune note enregistrée pour cette période.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                  <th className="py-3 px-6">Évaluation</th>
                  <th className="py-3 px-4">Élève / Niveau</th>
                  <th className="py-3 px-4">Étape</th>
                  <th className="py-3 px-4">Compétence</th>
                  <th className="py-3 px-6 text-right">Résultat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-sm">
                {gradedAssignments.map((g) => (
                  <tr key={g.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3.5 px-6">
                      <p className="font-medium text-slate-900">{g.title}</p>
                      <p className="text-xs text-slate-500">{g.subject}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <p className="text-slate-900">{g.studentName}</p>
                      <p className="text-xs text-slate-500">{g.gradeLevel}</p>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-slate-600">
                      {g.term} · Poids {g.weight} %
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>{g.competencyLevel}</span>
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right whitespace-nowrap font-mono tabular-nums">
                      <span className="font-semibold text-slate-900">{g.grade} %</span>
                      <span className="text-xs text-slate-500 ml-1.5">
                        ({getCanadianLetterGrade(g.grade)})
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Note on Grade 1 Assessment */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex items-start gap-3 text-sm text-slate-600">
        <BookMarked className="w-4 h-4 text-red-700 mt-0.5 shrink-0" />
        <p>
          <span className="font-medium text-slate-900">Barème canadien adapté : </span>
          En 1re année du primaire, l’évaluation met l’accent sur les niveaux de compétence
          (Très satisfaisant, Satisfaisant, En progression) en complément du suivi chiffré,
          tandis que le primaire (2e–6e) et le secondaire utilisent la pondération officielle par
          étape.
        </p>
      </div>
    </div>
  );
}
