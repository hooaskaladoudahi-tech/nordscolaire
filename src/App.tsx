import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  CalendarX2,
  Download,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Plus,
  Trash2,
  TrendingUp,
  UserPlus,
  X,
} from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { PortalLanding } from './components/PortalLanding';
import { StudentAvatar } from './components/StudentAvatar';
import { DashboardHome, type WorkspaceTab } from './components/DashboardHome';
import { HomeworkView } from './components/HomeworkView';
import { GradesOverview } from './components/GradesOverview';
import { NotificationsCenter } from './components/NotificationsCenter';
import { SecurePortalView } from './components/SecurePortalView';
import { TrPlusApp } from './trplus/TrPlusApp';
import { useSchoolPortal } from './hooks/useSchoolPortal';
import { GRADE_LEVELS, PROVINCES } from './lib/canadianCurriculum';
import type { CanadianProvince, GradeLevel, RolePerspective } from './types/school';

function SchoolDashboardApp() {
  const {
    user,
    authReady,
    profile,
    students,
    assignments,
    bulletins,
    absences,
    notifications,
    dataLoading,
    actionBusy,
    signingOut,
    errorBanner,
    login,
    logout,
    setRolePerspective,
    updatePreferences,
    addStudent,
    deleteStudent,
    deleteAllStudents,
    addAssignment,
    deleteAssignment,
    submitHomework,
    gradeHomework,
    logAbsence,
    deleteAbsence,
    justifyAbsence,
    createBulletin,
    updateBulletin,
    publishBulletin,
    acknowledgeBulletin,
    markNotificationRead,
    markAllNotificationsRead,
  } = useSchoolPortal();

  const [activeApp, setActiveApp] = useState<'nordscolaire' | 'trplus'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#/tr-plus'
      ? 'trplus'
      : 'nordscolaire',
  );
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [selectedStudentId, setSelectedStudentId] = useState<string>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Add Student Modal
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [stuName, setStuName] = useState('');
  const [stuGrade, setStuGrade] = useState<GradeLevel>('1re année');
  const [stuSchool, setStuSchool] = useState('');
  const [stuProvince, setStuProvince] = useState<CanadianProvince>('QC');
  const [stuTeacher, setStuTeacher] = useState('');

  // Confirm Delete Modal
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; name: string } | 'all' | null>(null);

  useEffect(() => {
    const syncFromHash = () => {
      setActiveApp(window.location.hash === '#/tr-plus' ? 'trplus' : 'nordscolaire');
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const switchApp = (target: 'nordscolaire' | 'trplus') => {
    setActiveApp(target);
    if (target === 'trplus') {
      window.location.hash = '#/tr-plus';
    } else if (window.location.hash === '#/tr-plus') {
      window.location.hash = '';
    }
  };

  if (activeApp === 'trplus') {
    return (
      <TrPlusApp
        user={user}
        authReady={authReady}
        signingOut={signingOut}
        errorBanner={errorBanner}
        onSignIn={login}
        onSignOut={logout}
        onSwitchToNordScolaire={() => switchApp('nordscolaire')}
      />
    );
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 space-y-4">
          <div className="h-5 w-36 bg-slate-200 rounded animate-pulse" />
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
          <Loader2 className="w-7 h-7 text-red-700 animate-spin mx-auto mb-4" />
          <h2 className="font-display text-lg font-semibold text-slate-900 mb-1">
            Déconnexion en cours
          </h2>
          <p className="text-sm text-slate-500">
            Fermeture sécurisée de votre session NordScolaire...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <PortalLanding
        onSignIn={login}
        onOpenTrPlus={() => switchApp('trplus')}
        errorBanner={errorBanner}
      />
    );
  }

  const activeRole: RolePerspective = profile?.activeRole || 'enseignant';
  const unreadNotificationsCount = notifications.filter((n) => !n.isRead).length;
  const activeStudent = students.find((s) => s.id === selectedStudentId) || null;

  const navItems: {
    id: WorkspaceTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Tableau de bord', icon: LayoutDashboard },
    { id: 'homework', label: 'Cahier de devoirs', icon: BookOpen },
    { id: 'grades', label: 'Notes en direct', icon: TrendingUp },
    {
      id: 'notifications',
      label: 'Notifications',
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
    },
    { id: 'bulletins', label: 'Portail : Bulletins', icon: FileCheck2 },
    { id: 'absences', label: 'Portail : Absences', icon: CalendarX2 },
  ];

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stuName.trim()) return;
    await addStudent({
      fullName: stuName,
      gradeLevel: stuGrade,
      schoolName: stuSchool,
      province: stuProvince,
      homeroomTeacher: stuTeacher,
    });
    setShowAddStudentModal(false);
    setStuName('');
    setStuSchool('');
    setStuTeacher('');
  };

  const tabTitles: Record<WorkspaceTab, string> = {
    overview: 'Tableau de bord',
    homework: 'Cahier de devoirs',
    grades: 'Notes et progression',
    notifications: 'Notifications automatisées',
    bulletins: 'Bulletins scolaires',
    absences: 'Absences et retards',
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-6 flex items-center justify-between border-b border-slate-200 shrink-0">
        <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
          NordScolaire
        </span>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 cursor-pointer"
          aria-label="Fermer le menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-red-700 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    isActive ? 'text-red-100' : 'text-red-700 font-semibold'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-2 mt-2 border-t border-slate-200">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              switchApp('trplus');
            }}
            className="w-full flex items-center justify-between px-3 py-2.5 text-sm font-semibold rounded-lg text-blue-700 hover:bg-blue-50 transition-colors whitespace-nowrap cursor-pointer"
          >
            <span className="flex items-center gap-2.5">
              <Download className="w-4 h-4 shrink-0" />
              <span>App tr+ (Cahiers)</span>
            </span>
          </button>
        </div>
      </nav>

      {/* Student Selector */}
      <div className="px-4 pt-4 pb-6 border-t border-slate-200 flex-1 overflow-y-auto">
        <div className="flex items-center justify-between px-2 mb-3">
          <span className="text-xs font-semibold text-slate-500">
            Dossiers élèves ({students.length})
          </span>
          <button
            type="button"
            onClick={() => setShowAddStudentModal(true)}
            className="p-1 text-slate-500 hover:text-red-700 rounded cursor-pointer"
            title="Ajouter un élève"
            aria-label="Ajouter un élève"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              setSelectedStudentId('all');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedStudentId === 'all'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:bg-slate-50'
            }`}
          >
            Tous les niveaux (1re à Sec. 5)
          </button>

          {students.map((stu) => {
            const isSelected = selectedStudentId === stu.id;
            return (
              <div
                key={stu.id}
                className={`group flex items-center justify-between gap-1 rounded-lg pr-1 transition-colors ${
                  isSelected ? 'bg-slate-100 text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setSelectedStudentId(stu.id);
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 min-w-0 flex items-center gap-2.5 px-2.5 py-2 text-left cursor-pointer"
                >
                  <StudentAvatar
                    name={stu.fullName}
                    avatarKey={stu.avatarKey}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">
                      {stu.fullName}
                    </p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {stu.gradeLevel} · {stu.province}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget({ id: stu.id, name: stu.fullName })}
                  className="p-1.5 text-slate-400 hover:text-red-700 rounded transition-colors shrink-0 cursor-pointer"
                  title={`Effacer ${stu.fullName}`}
                  aria-label={`Effacer ${stu.fullName}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>

        {students.length > 0 && (
          <div className="mt-4 pt-3 border-t border-slate-200 px-2">
            <button
              type="button"
              onClick={() => setDeleteTarget('all')}
              className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 border border-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Effacer tous les élèves</span>
            </button>
          </div>
        )}
      </div>

      {/* Account Footer */}
      <div className="p-4 border-t border-slate-200 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-900 truncate">
              {profile?.displayName || user.displayName || 'Utilisateur'}
            </p>
            <p className="text-[11px] text-slate-500 truncate">{user.email}</p>
          </div>
          <button
            type="button"
            disabled={signingOut}
            onClick={logout}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-red-700 disabled:opacity-60 rounded-lg hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
            title="Se déconnecter"
            aria-label="Se déconnecter"
          >
            {signingOut ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <LogOut className="w-4 h-4" />
            )}
            <span>{signingOut ? 'Sortie...' : 'Déconnexion'}</span>
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[264px] shrink-0 flex-col bg-white border-r border-slate-200 sticky top-0 h-screen no-print">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative z-10 w-[272px] max-w-[85vw] bg-white h-full border-r border-slate-200">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-30 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 cursor-pointer"
              aria-label="Ouvrir le menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="text-sm text-slate-500 truncate">
              <span>Portail Canada</span>
              <span className="mx-2 text-slate-300">/</span>
              <span className="text-slate-700 font-medium">
                {activeStudent ? `${activeStudent.fullName} (${activeStudent.gradeLevel})` : 'Tous les élèves'}
              </span>
              <span className="mx-2 text-slate-300 hidden sm:inline">/</span>
              <span className="text-slate-900 font-semibold hidden sm:inline">
                {tabTitles[activeTab]}
              </span>
            </div>
          </div>

          {/* Role Perspective Switcher + Notifications Button */}
          <div className="flex items-center gap-3 shrink-0">
            <div
              className="hidden sm:flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
              role="group"
              aria-label="Vue de rôle"
            >
              {(
                [
                  { id: 'enseignant', label: 'Enseignant' },
                  { id: 'parent', label: 'Parent' },
                  { id: 'eleve', label: 'Élève' },
                ] as const
              ).map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRolePerspective(r.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activeRole === r.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className="inline-flex items-center gap-2 px-3 py-2 border border-slate-200 hover:bg-slate-50 text-slate-800 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Bell className="w-4 h-4 text-red-700" />
              <span className="hidden md:inline">Alertes</span>
              <span className="font-mono font-semibold tabular-nums">
                {unreadNotificationsCount}
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Role Switcher Strip */}
        <div className="sm:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center justify-between gap-2 no-print">
          <span className="text-xs text-slate-500">Rôle :</span>
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(
              [
                { id: 'enseignant', label: 'Enseignant' },
                { id: 'parent', label: 'Parent' },
                { id: 'eleve', label: 'Élève' },
              ] as const
            ).map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setRolePerspective(r.id)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  activeRole === r.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
          {dataLoading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-28 bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
                  />
                ))}
              </div>
              <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
            </div>
          ) : students.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center max-w-2xl mx-auto mt-6">
              <GraduationCap className="w-10 h-10 text-red-700 mx-auto mb-4" />
              <h1 className="font-display text-2xl font-bold text-slate-900 mb-2">
                Aucun élève enregistré dans votre portail
              </h1>
              <p className="text-sm text-slate-600 leading-relaxed mb-7">
                Ajoutez vos vrais élèves (<strong>1re année</strong>,{' '}
                <strong>primaire 2e–6e</strong> ou <strong>secondaire 1–5</strong>) pour gérer
                leurs cahiers de devoirs, notes en direct, bulletins et absences.
              </p>

              <button
                type="button"
                onClick={() => setShowAddStudentModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-red-700 hover:bg-red-800 text-white text-sm font-semibold rounded-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Ajouter un vrai élève</span>
              </button>
            </div>
          ) : (
            <>
              {activeTab === 'overview' && (
                <DashboardHome
                  students={students}
                  selectedStudentId={selectedStudentId}
                  assignments={assignments}
                  bulletins={bulletins}
                  absences={absences}
                  notifications={notifications}
                  onNavigate={setActiveTab}
                />
              )}

              {activeTab === 'homework' && (
                <HomeworkView
                  students={students}
                  selectedStudentId={selectedStudentId}
                  assignments={assignments}
                  role={activeRole}
                  busy={actionBusy}
                  onAddAssignment={addAssignment}
                  onSubmitHomework={submitHomework}
                  onGradeHomework={gradeHomework}
                  onDeleteAssignment={deleteAssignment}
                />
              )}

              {activeTab === 'grades' && (
                <GradesOverview
                  students={students}
                  selectedStudentId={selectedStudentId}
                  assignments={assignments}
                />
              )}

              {activeTab === 'notifications' && (
                <NotificationsCenter
                  notifications={notifications}
                  selectedStudentId={selectedStudentId}
                  profile={profile}
                  onMarkRead={markNotificationRead}
                  onMarkAllRead={markAllNotificationsRead}
                  onUpdatePrefs={updatePreferences}
                />
              )}

              {(activeTab === 'bulletins' || activeTab === 'absences') && (
                <SecurePortalView
                  key={activeTab}
                  initialSection={activeTab}
                  students={students}
                  selectedStudentId={selectedStudentId}
                  bulletins={bulletins}
                  absences={absences}
                  role={activeRole}
                  busy={actionBusy}
                  onPublishBulletin={publishBulletin}
                  onAcknowledgeBulletin={acknowledgeBulletin}
                  onCreateBulletin={createBulletin}
                  onUpdateBulletin={updateBulletin}
                  onLogAbsence={logAbsence}
                  onDeleteAbsence={deleteAbsence}
                  onJustifyAbsence={justifyAbsence}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                Ajouter un dossier élève
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleAddStudentSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Nom complet de l’élève
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={stuName}
                  onChange={(e) => setStuName(e.target.value)}
                  placeholder="Ex. Félix Arsenault"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Niveau scolaire
                  </label>
                  <select
                    value={stuGrade}
                    onChange={(e) => setStuGrade(e.target.value as GradeLevel)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {GRADE_LEVELS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Province (Canada)
                  </label>
                  <select
                    value={stuProvince}
                    onChange={(e) => setStuProvince(e.target.value as CanadianProvince)}
                    className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                  >
                    {PROVINCES.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  École
                </label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={stuSchool}
                  onChange={(e) => setStuSchool(e.target.value)}
                  placeholder="Nom de l'école au Canada"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Enseignant(e) titulaire
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={stuTeacher}
                  onChange={(e) => setStuTeacher(e.target.value)}
                  placeholder="Nom de l'enseignant(e)"
                  className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg"
                />
              </div>
              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 text-sm text-slate-600 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={actionBusy}
                  className="px-4 py-2 bg-red-700 hover:bg-red-800 text-white text-sm font-medium rounded-lg cursor-pointer"
                >
                  Créer le dossier
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Student Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-semibold text-slate-900">
                {deleteTarget === 'all'
                  ? 'Effacer tous les dossiers élèves ?'
                  : `Effacer ${deleteTarget.name} ?`}
              </h3>
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Fermer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed mb-6">
              {deleteTarget === 'all'
                ? 'Tous les élèves ainsi que leurs devoirs, notes, bulletins, absences et notifications seront définitivement supprimés.'
                : 'Ce dossier élève ainsi que ses devoirs, notes, bulletins, absences et notifications associés seront définitivement supprimés.'}
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 text-sm font-medium text-slate-600 cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                disabled={actionBusy}
                onClick={async () => {
                  if (deleteTarget === 'all') {
                    await deleteAllStudents();
                    setSelectedStudentId('all');
                  } else {
                    await deleteStudent(deleteTarget.id);
                    if (selectedStudentId === deleteTarget.id) {
                      setSelectedStudentId('all');
                    }
                  }
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 bg-red-700 hover:bg-red-800 disabled:opacity-60 text-white text-sm font-medium rounded-lg cursor-pointer"
              >
                {actionBusy ? 'Suppression...' : 'Confirmer la suppression'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SchoolDashboardApp />
    </ErrorBoundary>
  );
}
