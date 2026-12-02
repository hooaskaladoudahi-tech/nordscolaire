import { useState } from 'react';
import {
  Bell,
  BookOpen,
  FileCheck2,
  GraduationCap,
  Lock,
  TrendingUp,
} from 'lucide-react';
import { PORTAL_CAMPUS_IMAGE } from '../lib/canadianCurriculum';

interface PortalLandingProps {
  onSignIn: () => Promise<void>;
  onOpenTrPlus: () => void;
  errorBanner: string | null;
}

export function PortalLanding({ onSignIn, onOpenTrPlus, errorBanner }: PortalLandingProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [signingIn, setSigningIn] = useState(false);

  const handleLogin = async () => {
    setSigningIn(true);
    try {
      await onSignIn();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="w-full bg-white border-b border-slate-200">
        <div className="max-w-[1320px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            NordScolaire
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#cahier"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Cahier de devoirs
            </a>
            <a
              href="#notes"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Notes en direct
            </a>
            <a
              href="#portail"
              className="hover:text-slate-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Portail sécurisé
            </a>
            <button
              type="button"
              onClick={onOpenTrPlus}
              className="text-blue-700 hover:text-blue-800 hover:underline underline-offset-4 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              App tr+
            </button>
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={handleLogin}
              disabled={signingIn}
              className="px-4 py-2 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? 'Connexion...' : 'Connexion portail'}
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1 max-w-[1320px] w-full mx-auto px-6 py-12 lg:py-16">
        {/* 2-Column Hero Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-slate-200 rounded-xl p-8 lg:p-10">
            <div>
              <p className="text-xs font-medium text-slate-500 mb-4">
                Canada · Primaire (1re à 6e année) · Secondaire (1 à 5)
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 leading-[1.12] [text-wrap:balance] mb-5">
                Cahier de devoirs scolaire et portail de suivi en temps réel
              </h1>
              <p className="text-base text-slate-600 leading-relaxed max-w-xl mb-8">
                Centralisez les devoirs rendus, le calcul instantané des notes par étape, les
                alertes automatisées aux parents et élèves ainsi que la gestion sécurisée des
                bulletins officiels et des absences.
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200">
              {errorBanner && (
                <p className="text-sm text-red-700 mb-4" role="alert">
                  {errorBanner}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={signingIn}
                  className="inline-flex items-center gap-2.5 px-5 py-3 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Lock className="w-4 h-4 shrink-0" />
                  <span>
                    {signingIn
                      ? 'Ouverture du portail Google...'
                      : 'Accéder au portail avec Google'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={onOpenTrPlus}
                  className="inline-flex items-center gap-2 px-4 py-3 border border-slate-200 hover:bg-slate-50 text-slate-800 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4 text-blue-700 shrink-0" />
                  <span>Ouvrir tr+ (Cahiers numériques)</span>
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-3">
                Accès vérifié Enseignant, Parent et Élève
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[320px] lg:min-h-[420px] relative">
            {!imgFailed ? (
              <img
                src={PORTAL_CAMPUS_IMAGE}
                alt="Établissement scolaire canadien en automne"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-10 bg-slate-100 text-slate-600">
                <GraduationCap className="w-12 h-12 text-slate-400 mb-3" />
                <p className="font-display font-semibold text-slate-800">
                  Réseau scolaire canadien NordScolaire
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Québec · Ontario · Nouveau-Brunswick · Ouest canadien
                </p>
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-6 text-white">
              <p className="text-xs text-slate-200 mb-1">
                Étapes 1, 2 et 3 · Barème canadien (%) et compétences
              </p>
              <p className="font-display text-base font-semibold">
                Suivi unifié de la 1re année jusqu’au secondaire
              </p>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Feature Overview Strip */}
        <section className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div id="cahier" className="bg-white border border-slate-200 rounded-xl p-6">
            <BookOpen className="w-5 h-5 text-red-700 mb-3" />
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
              Cahier de devoirs multi-cycles
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Devoirs filtrés pour la 1re année, les autres années du primaire et le secondaire
              avec remise en un clic.
            </p>
          </div>

          <div id="notes" className="bg-white border border-slate-200 rounded-xl p-6">
            <TrendingUp className="w-5 h-5 text-red-700 mb-3" />
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
              Notes et compétences en direct
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Moyennes pondérées calculées instantanément dès la correction, avec cotes
              canadiennes et niveaux de compétence.
            </p>
          </div>

          <div id="notifications" className="bg-white border border-slate-200 rounded-xl p-6">
            <Bell className="w-5 h-5 text-red-700 mb-3" />
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
              Notifications automatisées
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Alertes instantanées aux parents et élèves lors d’un devoir rendu, d’une nouvelle
              note ou d’une absence.
            </p>
          </div>

          <div id="portail" className="bg-white border border-slate-200 rounded-xl p-6">
            <FileCheck2 className="w-5 h-5 text-red-700 mb-3" />
            <h2 className="font-display text-base font-semibold text-slate-900 mb-1.5">
              Bulletins et absences sécurisés
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Publication contrôlée des bulletins par étape, signature parentale et
              justification d’absences protégées.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1320px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>NordScolaire Canada — Cahier de devoirs et portail scolaire</span>
          <span>Synchronisation temps réel · Accès authentifié</span>
        </div>
      </footer>
    </div>
  );
}
