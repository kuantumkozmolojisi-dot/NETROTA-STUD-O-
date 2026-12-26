import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  Brain,
  CalendarClock,
  ClipboardCheck,
  LayoutDashboard,
  Menu,
  Moon,
  Sun,
  UserCog,
  Trophy,
  Search,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import type {
  AppState,
  CompletedTest,
  ExamTrack,
  MockExam,
  NavSection,
  Question,
  ReviewRating,
  StudyBlock,
  SubjectId,
  TestPreset,
  TopicStatus,
  UserProfile,
  WatermarkStyle,
} from './types';
import { QUESTION_BANK } from './data/questions';
import { ADVANCED_QUESTIONS } from './data/advanced-questions';
import { enrichQuestion, findNearDuplicate, prepareBalancedQuestionSet, selectBlueprintBalancedQuestions } from './data/question-quality';
import { DEFAULT_APP_STATE, loadAppState, saveAppState, shuffleArray } from './data/seed';
import { SUBJECT_MAP } from './data/topics';
import { AvatarDisplay, NetRotaMonogram } from './components/BrandMark';
import { GlobalSearch } from './components/GlobalSearch';
import { useAppNavigation } from './hooks/useAppNavigation';
import { StudentDashboard } from './components/StudentDashboard';
import { LearningCenter } from './components/LearningCenter';
import { TopicAtlas } from './components/TopicAtlas';
import { type ActiveTestSession, TestCenter } from './components/TestCenter';
import { MockAnalytics } from './components/MockAnalytics';
import { ErrorNotebook } from './components/ErrorNotebook';
import { StudyPlanner } from './components/StudyPlanner';
import { UserPanel } from './components/UserPanel';
import { SocialHub } from './components/SocialHub';
import { createInitialReview, localDateKey, rateReview } from './learning/engine';
import { useCloudSync } from './hooks/useCloudSync';
import studentAvatar from './assets/images/netrota_student_avatar_1797769861274.jpg';

const NAV_ITEMS: { id: NavSection; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'panel', label: 'Öğrenci Paneli', icon: LayoutDashboard },
  { id: 'konular', label: 'Konu Atlası', icon: BookOpen },
  { id: 'ogrenme', label: 'Öğrenme Merkezi', icon: Brain },
  { id: 'testler', label: 'Test Merkezi', icon: ClipboardCheck },
  { id: 'denemeler', label: 'Deneme Analizi', icon: BarChart3 },
  { id: 'hatadefteri', label: 'Hata Defteri', icon: BookMarked },
  { id: 'program', label: 'Haftalık Program', icon: CalendarClock },
  { id: 'kullanici', label: 'Kullanıcı Paneli', icon: UserCog },
  { id: 'sosyal', label: 'Arena & Topluluk', icon: Trophy },
];

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const cloud = useCloudSync(state, setState);
  const { activeSection: activeNav, navigate: navigateToSection } = useAppNavigation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() => typeof navigator === 'undefined' || navigator.onLine);
  const [pendingSession, setPendingSession] = useState<ActiveTestSession | null>(null);

  // Sync theme to <html>
  useEffect(() => {
    const root = document.documentElement;
    if (state.profile.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [state.profile.theme]);

  // Persist state to localStorage
  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    const updateConnection = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', updateConnection);
    window.addEventListener('offline', updateConnection);
    return () => {
      window.removeEventListener('online', updateConnection);
      window.removeEventListener('offline', updateConnection);
    };
  }, []);

  useEffect(() => {
    const handleGlobalKeys = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setIsSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setIsSearchOpen(false);
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleGlobalKeys);
    return () => window.removeEventListener('keydown', handleGlobalKeys);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen && !isSearchOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobileMenuOpen, isSearchOpen]);

  const allQuestions = useMemo(
    () => [...QUESTION_BANK, ...ADVANCED_QUESTIONS, ...state.customQuestions].map((question) => ({
      ...enrichQuestion(question),
      reviewStatus: state.questionReviews?.[question.id] ?? question.reviewStatus ?? (question.isCustom ? 'pending' : 'approved'),
    })),
    [state.customQuestions, state.questionReviews],
  );

  const openErrorCount = useMemo(
    () => state.errorBook.filter((e) => !e.resolved).length,
    [state.errorBook],
  );

  const handleNavigate = useCallback((section: NavSection) => {
    navigateToSection(section);
    setMobileMenuOpen(false);
    setIsSearchOpen(false);
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }, [navigateToSection]);

  const handleUpdateProfile = useCallback((patch: Partial<UserProfile>) => {
    setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
  }, []);

  const handleUpdateWatermark = useCallback(
    (patch: { watermarkStyle?: WatermarkStyle; watermarkOpacity?: number }) => {
      setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
    },
    [],
  );

  const handleUpdateTopicStatus = useCallback((topicId: string, status: TopicStatus) => {
    setState((prev) => ({
      ...prev,
      topicProgress: { ...prev.topicProgress, [topicId]: status },
    }));
  }, []);

  const handleUpdateTopicNote = useCallback((topicId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      topicNotes: { ...prev.topicNotes, [topicId]: note },
    }));
  }, []);

  const handleStartPreset = useCallback(
    (preset: TestPreset) => {
      const pool = allQuestions.filter(
        (q) => q.reviewStatus === 'approved' && q.track === preset.track && (preset.subject === 'karma' || q.subject === preset.subject),
      );
      const chosen = prepareBalancedQuestionSet(
        selectBlueprintBalancedQuestions(pool, preset.questionCount, state.completedTests),
      );
      if (chosen.length === 0) return;
      setPendingSession({
        title: preset.title,
        code: preset.code,
        track: preset.track,
        subject: preset.subject,
        questions: chosen,
        durationMinutes: preset.durationMinutes,
        mode: 'sinav',
      });
      handleNavigate('testler');
    },
    [allQuestions, handleNavigate, state.completedTests],
  );

  const handleStartTopicTest = useCallback(
    (track: ExamTrack, subject: SubjectId, topicId: string, topicTitle: string) => {
      const topicPool = allQuestions.filter(
        (q) => q.reviewStatus === 'approved' && q.track === track && q.subject === subject && q.topicId === topicId,
      );
      const pool = topicPool.length > 0
        ? topicPool
        : allQuestions.filter((q) => q.reviewStatus === 'approved' && q.track === track && q.subject === subject);
      if (pool.length === 0) return;
      setPendingSession({
        title: topicPool.length > 0
          ? `${SUBJECT_MAP[subject].label} — ${topicTitle}`
          : `${SUBJECT_MAP[subject].label} — Genel Test`,
        code: `NR-${SUBJECT_MAP[subject].shortLabel}-${String(Math.floor(100 + Math.random() * 899))}`,
        track,
        subject,
        questions: prepareBalancedQuestionSet(selectBlueprintBalancedQuestions(pool, 6, state.completedTests)),
        durationMinutes: Math.max(6, Math.min(6, pool.length) * 2),
        mode: 'alistirma',
      });
      handleNavigate('testler');
    },
    [allQuestions, handleNavigate, state.completedTests],
  );

  const handleFinishTest = useCallback(
    (result: CompletedTest, wrongList: { questionId: string; selectedIndex?: number }[]) => {
      setState((prev) => {
        const today = localDateKey();
        const existingMap = new Map(prev.errorBook.map((e) => [e.questionId, e]));
        const wrongIds = new Set(wrongList.map((item) => item.questionId));
        wrongList.forEach(({ questionId, selectedIndex }) => {
          const prevEntry = existingMap.get(questionId);
          existingMap.set(questionId, {
            questionId,
            addedAt: today,
            testTitle: result.presetTitle,
            selectedIndex,
            note: prevEntry?.note ?? '',
            resolved: false,
            attempts: (prevEntry?.attempts ?? 0) + 1,
          });
        });

        const nextReviewProgress = { ...prev.reviewProgress };
        result.questionIds.forEach((questionId) => {
          const wasAnsweredCorrectly = result.answers[questionId] !== undefined && !wrongIds.has(questionId);
          if (!wasAnsweredCorrectly) return;
          const previousError = existingMap.get(questionId);
          if (previousError && !previousError.resolved) {
            existingMap.set(questionId, { ...previousError, resolved: true });
          }
          if (nextReviewProgress[questionId]) {
            nextReviewProgress[questionId] = rateReview(nextReviewProgress[questionId], questionId, 'good');
          }
        });
        wrongList.forEach(({ questionId }) => {
          nextReviewProgress[questionId] = rateReview(nextReviewProgress[questionId], questionId, 'again');
        });

        const todayLabel = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][new Date().getDay()];
        const updatedHistory = prev.profile.weeklySolvedHistory.map((item) =>
          item.day === todayLabel
            ? {
                ...item,
                solved: item.solved + result.totalQuestions,
                minutes: item.minutes + Math.max(1, Math.round(result.durationSeconds / 60)),
              }
            : item,
        );

        return {
          ...prev,
          completedTests: [...prev.completedTests, result],
          errorBook: Array.from(existingMap.values()),
          reviewProgress: nextReviewProgress,
          profile: {
            ...prev.profile,
            totalStudyMinutes:
              prev.profile.totalStudyMinutes + Math.max(1, Math.round(result.durationSeconds / 60)),
            weeklySolvedHistory: updatedHistory,
          },
        };
      });
    },
    [allQuestions],
  );

  const handleRateReview = useCallback((questionId: string, rating: ReviewRating) => {
    setState((prev) => ({
      ...prev,
      reviewProgress: {
        ...prev.reviewProgress,
        [questionId]: rateReview(prev.reviewProgress[questionId] ?? createInitialReview(questionId), questionId, rating),
      },
    }));
  }, []);

  const handleAddMock = useCallback((exam: MockExam) => {
    setState((prev) => ({
      ...prev,
      mockExams: [...prev.mockExams, exam].sort((a, b) => a.date.localeCompare(b.date)),
    }));
  }, []);

  const handleDeleteMock = useCallback((id: string) => {
    setState((prev) => ({ ...prev, mockExams: prev.mockExams.filter((m) => m.id !== id) }));
  }, []);

  const handleUpdateErrorEntry = useCallback(
    (questionId: string, patch: { note?: string; resolved?: boolean }) => {
      setState((prev) => ({
        ...prev,
        errorBook: prev.errorBook.map((e) => (e.questionId === questionId ? { ...e, ...patch } : e)),
      }));
    },
    [],
  );

  const handleRemoveErrorEntry = useCallback((questionId: string) => {
    setState((prev) => ({
      ...prev,
      errorBook: prev.errorBook.filter((e) => e.questionId !== questionId),
    }));
  }, []);

  const handleAddStudyBlock = useCallback((block: StudyBlock) => {
    setState((prev) => ({ ...prev, studyBlocks: [...prev.studyBlocks, block] }));
  }, []);

  const handleToggleStudyBlock = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studyBlocks: prev.studyBlocks.map((b) =>
        b.id === id ? { ...b, completed: !b.completed } : b,
      ),
    }));
  }, []);

  const handleDeleteStudyBlock = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      studyBlocks: prev.studyBlocks.filter((b) => b.id !== id),
    }));
  }, []);

  const handleLogFocusMinutes = useCallback((minutes: number) => {
    setState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        totalStudyMinutes: prev.profile.totalStudyMinutes + minutes,
      },
    }));
  }, []);

  const handleAddCustomQuestion = useCallback((q: Question) => {
    const duplicate = findNearDuplicate(q, allQuestions);
    if (duplicate) {
      window.alert('Bu soru, soru havuzundaki “' + duplicate.topicLabel + '” etiketli bir soruya çok benziyor. Tekrarı önlemek için eklenmedi.');
      return;
    }
    setState((prev) => ({ ...prev, customQuestions: [...prev.customQuestions, { ...q, reviewStatus: 'pending' }] }));
  }, [allQuestions]);

  const handleDeleteCustomQuestion = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      customQuestions: prev.customQuestions.filter((q) => q.id !== id),
      questionReviews: Object.fromEntries(Object.entries(prev.questionReviews ?? {}).filter(([questionId]) => questionId !== id)),
    }));
  }, []);

  const handleReviewQuestion = useCallback((id: string, status: 'approved' | 'rejected') => {
    const reviewedAt = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      customQuestions: prev.customQuestions.map((question) => question.id === id
        ? {
            ...question,
            reviewStatus: status,
            reviewedBy: prev.profile.fullName || 'Koç / Eğitmen',
            reviewedAt,
            verification: status === 'approved'
              ? { status: 'author-checked', note: 'İçerik koç/eğitmen onayından geçti; kaynak künyesi uygulama kaydında saklanıyor.', checkedAt: reviewedAt.slice(0, 10) }
              : question.verification,
          }
        : question),
      questionReviews: {
        ...(prev.questionReviews ?? {}),
        [id]: status,
      },
    }));
  }, []);

  const currentNavLabel = NAV_ITEMS.find((n) => n.id === activeNav)?.label ?? 'Öğrenci Paneli';

  return (
    <div className="min-h-screen flex bg-[#F6F7F9] dark:bg-[#0B1120] text-[#0F172A] dark:text-[#F1F5F9]">
      <a href="#main-content" className="skip-link">Ana içeriğe geç</a>
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <button
          type="button"
          className="no-print fixed inset-0 z-40 border-0 p-0 bg-slate-950/50 backdrop-blur-[1px] lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Gezinme menüsünü kapat"
        />
      )}

      {/* Left Sidebar Navigation */}
      <aside
        className={`no-print fixed lg:sticky top-0 left-0 z-50 h-screen w-[256px] shrink-0 bg-white dark:bg-[#111A2E] border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 ease-out lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Brand zone */}
          <div className="h-16 px-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <button
              onClick={() => handleNavigate('panel')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <NetRotaMonogram size={30} />
              <span className="font-display font-bold text-lg tracking-tight text-slate-900 dark:text-white whitespace-nowrap shrink-0">
                NetRota Studio
              </span>
            </button>
            <button
              onClick={() => setMobileMenuOpen(false)}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Menüyü kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav items */}
          <nav className="p-3 space-y-1 overflow-y-auto flex-1" aria-label="Ana menü">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/80 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'hatadefteri' && openErrorCount > 0 && (
                    <span
                      className={`font-mono text-[11px] tabular-nums ${
                        isActive ? 'text-blue-100' : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {openErrorCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom user profile card */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => handleNavigate('kullanici')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors text-left cursor-pointer"
          >
            <AvatarDisplay
              fullName={state.profile.fullName}
              usePhoto={state.profile.usePhotoAvatar}
              photoSrc={studentAvatar}
              sizeClass="w-9 h-9"
            />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                {state.profile.fullName}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                {state.profile.targetExam} · {state.profile.role === 'ogrenci' ? 'Öğrenci' : state.profile.role === 'veli' ? 'Veli' : 'Koç'}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean 1-row top contextual header */}
        <header className="no-print sticky top-0 z-30 h-16 px-4 sm:px-6 lg:px-8 bg-white/90 dark:bg-[#111A2E]/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Menüyü aç"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0 truncate">
              <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap">
                NetRota Studio
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
                /
              </span>
              <span className="font-medium text-slate-900 dark:text-white truncate">
                {currentNavLabel}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 rounded-lg px-2 py-2 text-[11px] font-medium ${isOnline ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}
              role="status"
              aria-live="polite"
              title={isOnline ? 'Bağlantı var; yerel kayıt ve bulut eşitleme kullanılabilir.' : 'Çevrimdışısınız; bu cihazdaki kayıtlar çalışmaya devam eder.'}
            >
              {isOnline ? <Wifi className="w-4 h-4" aria-hidden="true" /> : <WifiOff className="w-4 h-4" aria-hidden="true" />}
              <span className="hidden md:inline">{isOnline ? 'Çevrimiçi' : 'Çevrimdışı'}</span>
            </span>
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Genel aramayı aç"
              title="Genel arama (Ctrl+K)"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span className="hidden lg:inline">Ara</span>
            </button>
            <button
              onClick={() =>
                handleUpdateProfile({ theme: state.profile.theme === 'dark' ? 'light' : 'dark' })
              }
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              aria-label={state.profile.theme === 'dark' ? 'Açık temaya geç' : 'Koyu temaya geç'}
            >
              {state.profile.theme === 'dark' ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <button
              onClick={() => handleNavigate('testler')}
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test Çöz
            </button>
          </div>
        </header>

        {/* Active Page Viewport */}
        <main id="main-content" tabIndex={-1} aria-label="Ana içerik" className="flex-1 w-full min-w-0 max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {activeNav === 'panel' && (
            <StudentDashboard
              state={state}
              onNavigate={handleNavigate}
              onStartPreset={handleStartPreset}
              onToggleStudyBlock={handleToggleStudyBlock}
            />
          )}
          {activeNav === 'konular' && (
            <TopicAtlas
              state={state}
              onUpdateStatus={handleUpdateTopicStatus}
              onUpdateNote={handleUpdateTopicNote}
              allQuestions={allQuestions}
              onCompleteMiniAssessment={handleFinishTest}
              onStartTopicTest={handleStartTopicTest}
            />
          )}
          {activeNav === 'ogrenme' && (
            <LearningCenter
              state={state}
              allQuestions={allQuestions}
              onRateReview={handleRateReview}
              onStartTopicTest={handleStartTopicTest}
            />
          )}
          {activeNav === 'testler' && (
            <TestCenter
              state={state}
              allQuestions={allQuestions}
              pendingSession={pendingSession}
              onClearPendingSession={() => setPendingSession(null)}
              onFinishTest={handleFinishTest}
              onUpdateWatermark={handleUpdateWatermark}
            />
          )}
          {activeNav === 'denemeler' && (
            <MockAnalytics
              state={state}
              onAddMock={handleAddMock}
              onDeleteMock={handleDeleteMock}
            />
          )}
          {activeNav === 'hatadefteri' && (
            <ErrorNotebook
              state={state}
              allQuestions={allQuestions}
              onUpdateEntry={handleUpdateErrorEntry}
              onRemoveEntry={handleRemoveErrorEntry}
            />
          )}
          {activeNav === 'program' && (
            <StudyPlanner
              state={state}
              onAddBlock={handleAddStudyBlock}
              onToggleBlock={handleToggleStudyBlock}
              onDeleteBlock={handleDeleteStudyBlock}
              onLogFocusMinutes={handleLogFocusMinutes}
            />
          )}
          {activeNav === 'kullanici' && (
            <UserPanel
              state={state}
              allQuestions={allQuestions}
              onUpdateProfile={handleUpdateProfile}
              onAddCustomQuestion={handleAddCustomQuestion}
              onDeleteCustomQuestion={handleDeleteCustomQuestion}
              onReviewQuestion={handleReviewQuestion}
              onImportState={(next) => setState(next)}
              onResetState={() => setState(DEFAULT_APP_STATE)}
              cloudConfigured={cloud.configured}
              cloudUser={cloud.user}
              cloudStatus={cloud.status}
              cloudRecovery={cloud.passwordRecovery}
              cloudBusy={cloud.busy}
              onCloudSignIn={cloud.signIn}
              onCloudSignUp={cloud.signUp}
              onCloudResetPassword={cloud.resetPassword}
              onCloudUpdatePassword={cloud.updatePassword}
              onCloudSignOut={cloud.signOut}
              onCloudSync={cloud.syncNow}
            />
          )}
          {activeNav === 'sosyal' && (
            <SocialHub displayName={state.profile.fullName} examTrack={state.profile.targetExam} />
          )}
        </main>

        {/* Quiet clean footer */}
        <footer className="no-print border-t border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 lg:px-8 py-4 mt-8">
          <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span>© {new Date().getFullYear()} NetRota Studio · GitHub Pages uyumlu sınav hazırlık platformu</span>
            <span>Veriler cihazınızda saklanır; giriş yaptığınızda Supabase bulutuna eşitlenir</span>
          </div>
        </footer>
      </div>
      <GlobalSearch
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onNavigate={handleNavigate}
        allQuestions={allQuestions}
      />
    </div>
  );
}
