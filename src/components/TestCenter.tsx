import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Maximize2,
  Minimize2,
  Minus,
  Pause,
  Play,
  Plus,
  Printer,
  RotateCcw,
  SlidersHorizontal,
  XCircle,
} from 'lucide-react';
import type {
  AppState,
  CompletedTest,
  Difficulty,
  ExamTrack,
  Question,
  SubjectId,
  TestPreset,
  WatermarkStyle,
} from '../types';
import { EXAM_TRACK_INFO, SUBJECT_MAP, SUBJECTS, TOPICS } from '../data/topics';
import { EXAM_BLUEPRINTS, getBlueprintStatus, getSectionQuestions } from '../data/examBlueprints';
import { TEST_PRESETS } from '../data/questions';
import { calcNet, shuffleArray } from '../data/seed';
import { localDateKey } from '../learning/engine';
import { getCalibratedDifficulty, getReinforcementQuestions, personalizedQuestionHint, prepareBalancedQuestionSet, selectBlueprintBalancedQuestions } from '../data/question-quality';
import { QuestionMetadata, QuestionVisualView } from './QuestionVisual';
import { NetRotaCornerSeal, NetRotaWatermark } from './NetRotaWatermark';
import { isQuestionPublishable } from '../data/question-integrity';

export interface ActiveTestSession {
  title: string;
  code: string;
  track: ExamTrack;
  subject: SubjectId | 'karma';
  questions: Question[];
  durationMinutes: number;
  mode: 'sinav' | 'alistirma';
}

interface TestCenterProps {
  state: AppState;
  allQuestions: Question[];
  pendingSession: ActiveTestSession | null;
  onClearPendingSession: () => void;
  onFinishTest: (result: CompletedTest, wrongQuestions: { questionId: string; selectedIndex?: number }[]) => void;
  onUpdateWatermark: (patch: { watermarkStyle?: WatermarkStyle; watermarkOpacity?: number }) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

function formatTimer(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export const TestCenter: React.FC<TestCenterProps> = ({
  state,
  allQuestions,
  pendingSession,
  onClearPendingSession,
  onFinishTest,
  onUpdateWatermark,
}) => {
  const { profile } = state;

  // Lobby filters & custom test builder
  const [filterTrack, setFilterTrack] = useState<ExamTrack | 'all'>('all');
  const [customTrack, setCustomTrack] = useState<ExamTrack>(profile.targetExam);
  const [customSubject, setCustomSubject] = useState<SubjectId | 'karma'>('karma');
  const [customTopic, setCustomTopic] = useState('all');
  const [customDifficulty, setCustomDifficulty] = useState<Difficulty | 'Karma'>('Karma');
  const [customCount, setCustomCount] = useState<number>(6);
  const [customMode, setCustomMode] = useState<'sinav' | 'alistirma'>('sinav');
  const [showPrintPreview, setShowPrintPreview] = useState(false);
  const [readingMode, setReadingMode] = useState(false);
  const [readingTextSize, setReadingTextSize] = useState(19);

  // Active exam state
  const [activeSession, setActiveSession] = useState<ActiveTestSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number | undefined>>({});
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [questionDurations, setQuestionDurations] = useState<Record<string, number>>({});
  const [paused, setPaused] = useState(false);
  const [finishedResult, setFinishedResult] = useState<CompletedTest | null>(null);
  const [builderError, setBuilderError] = useState('');
  const storageKey = `netrota:active-exam:v1:${encodeURIComponent(profile.email || profile.fullName || 'guest')}`;
  const [persistenceReady, setPersistenceReady] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'error'>('saved');
  const customPool = useMemo(() => allQuestions.filter((question) =>
    isQuestionPublishable(question) &&
    !question.isCustom &&
    question.track === customTrack &&
    (customSubject === 'karma' || question.subject === customSubject) &&
    (customTopic === 'all' || question.topicId === customTopic) &&
    (customDifficulty === 'Karma' || question.difficulty === customDifficulty)
  ), [allQuestions, customTrack, customSubject, customTopic, customDifficulty]);

  const customCountOptions = useMemo(() => [...new Set(
    [1, 2, 3, 4, 5, 6, 10, 15, 20, 30, 40, customPool.length]
      .filter((count) => count > 0 && count <= customPool.length)
  )].sort((a, b) => a - b), [customPool.length]);

  const availableTopics = useMemo(() => TOPICS.filter((topic) =>
    topic.track === customTrack && (customSubject === 'karma' || topic.subject === customSubject)
  ), [customTrack, customSubject]);

  const blueprintCards = useMemo(() => EXAM_BLUEPRINTS.map((blueprint) => {
    const sections = getBlueprintStatus(allQuestions, blueprint);
    return {
      blueprint,
      sections,
      available: sections.reduce((sum, item) => sum + Math.min(item.available, item.section.questionCount), 0),
      ready: sections.every((item) => item.missing === 0),
    };
  }), [allQuestions]);

  useEffect(() => {
    if (customPool.length > 0 && !customCountOptions.includes(customCount)) {
      setCustomCount(customCountOptions[customCountOptions.length - 1]);
    }
  }, [customPool.length, customCountOptions, customCount]);

  useEffect(() => {
    if (customTopic !== 'all' && !availableTopics.some((topic) => topic.id === customTopic)) {
      setCustomTopic('all');
    }
  }, [availableTopics, customTopic]);

  useEffect(() => {
    if (customSubject !== 'karma' && !SUBJECTS.some((subject) => subject.id === customSubject && subject.tracks.includes(customTrack))) {
      setCustomSubject('karma');
    }
  }, [customTrack, customSubject]);


  // Launch externally triggered session (from Dashboard / Topic Atlas)
  useEffect(() => {
    if (pendingSession && pendingSession.questions.length > 0) {
      startSession(pendingSession);
      onClearPendingSession();
    }
  }, [pendingSession, onClearPendingSession]);

  const startSession = (session: ActiveTestSession) => {
    setActiveSession(session);
    setCurrentIndex(0);
    setAnswers({});
    setFlagged({});
    setSecondsLeft(session.durationMinutes * 60);
    setElapsedSeconds(0);
    setQuestionDurations({});
    setPaused(false);
    setFinishedResult(null);
    setShowPrintPreview(false);
    setReadingMode(false);
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
    setBuilderError('');
  };

  // Restore an unfinished exam before allowing autosave to write anything.
  useEffect(() => {
    if (persistenceReady) return;
    try {
      if (!pendingSession) {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) {
          const saved = JSON.parse(raw) as {
            version?: number; session?: ActiveTestSession; currentIndex?: number;
            answers?: Record<string, number | undefined>; flagged?: Record<string, boolean>;
            secondsLeft?: number; elapsedSeconds?: number; questionDurations?: Record<string, number>;
            savedAt?: number;
          };
          const session = saved.session;
          const valid = saved.version === 1 && session && Array.isArray(session.questions) &&
            session.questions.length > 0 && session.questions.every((q) =>
              q && typeof q.id === 'string' && Array.isArray(q.options) &&
              Number.isInteger(q.correctIndex) && q.correctIndex >= 0 && q.correctIndex < q.options.length
            );
          if (valid) {
            setActiveSession(session);
            setCurrentIndex(Math.max(0, Math.min(session.questions.length - 1, Number(saved.currentIndex) || 0)));
            setAnswers(saved.answers && typeof saved.answers === 'object' ? saved.answers : {});
            setFlagged(saved.flagged && typeof saved.flagged === 'object' ? saved.flagged : {});
            setSecondsLeft(Math.max(0, Number(saved.secondsLeft) || 0));
            setElapsedSeconds(Math.max(0, Number(saved.elapsedSeconds) || 0));
            setQuestionDurations(saved.questionDurations && typeof saved.questionDurations === 'object' ? saved.questionDurations : {});
            setPaused(false);
            setFinishedResult(null);
            setBuilderError('Önceki sınavınız kurtarıldı. Kaldığınız sorudan devam edebilirsiniz.');
          } else {
            window.localStorage.removeItem(storageKey);
          }
        }
      }
    } catch (error) {
      console.error('Sınav kaydı kurtarılamadı:', error);
      setSaveStatus('error');
    } finally {
      setPersistenceReady(true);
    }
  }, [storageKey, pendingSession]);

  // Persist every meaningful exam-state change synchronously via localStorage.
  useEffect(() => {
    if (!persistenceReady) return;
    try {
      if (!activeSession || finishedResult) {
        window.localStorage.removeItem(storageKey);
        setSaveStatus('saved');
        return;
      }
      const snapshot = {
        version: 1,
        session: activeSession,
        currentIndex,
        answers,
        flagged,
        secondsLeft,
        elapsedSeconds,
        questionDurations,
        savedAt: Date.now(),
      };
      window.localStorage.setItem(storageKey, JSON.stringify(snapshot));
      setSaveStatus('saved');
    } catch (error) {
      console.error('Sınav otomatik kaydedilemedi:', error);
      setSaveStatus('error');
    }
  }, [persistenceReady, storageKey, activeSession, currentIndex, answers, flagged, secondsLeft, elapsedSeconds, questionDurations, finishedResult]);

  const handleStartPreset = (preset: TestPreset) => {
    const pool = allQuestions.filter((q) => isQuestionPublishable(q) && !q.isCustom && q.track === preset.track && (preset.subject === 'karma' || q.subject === preset.subject));
    if (pool.length < preset.questionCount) {
      setBuilderError(`${preset.title}: ${pool.length}/${preset.questionCount} onaylı soru var. Eksik soruyla tam test başlatılmadı.`);
      return;
    }
    const chosen = prepareBalancedQuestionSet(selectBlueprintBalancedQuestions(pool, preset.questionCount, state.completedTests));
    if (chosen.length !== preset.questionCount) {
      setBuilderError('Soru seçimi doğrulanamadı; test güvenli biçimde başlatılmadı.');
      return;
    }
    startSession({
      title: preset.title,
      code: preset.code,
      track: preset.track,
      subject: preset.subject,
      questions: chosen,
      durationMinutes: preset.durationMinutes,
      mode: 'sinav',
    });
  };

  const handleBuildCustomTest = () => {
    const pool = customPool;
    if (pool.length === 0) {
      setBuilderError('Seçilen sınav, ders, konu ve zorluk birleşiminde onaylı soru bulunamadı.');
      return;
    }
    if (pool.length < customCount) {
      setBuilderError(`Bu filtrelerde ${pool.length} soru var; ${customCount} soruluk test için havuz yetersiz.`);
      return;
    }
    const shuffled = prepareBalancedQuestionSet(selectBlueprintBalancedQuestions(pool, customCount, state.completedTests));
    if (shuffled.length !== customCount) {
      setBuilderError('Soru seçimi doğrulanamadı; test başlatılmadı.');
      return;
    }
    const subjLabel = customSubject === 'karma' ? 'Karma' : SUBJECT_MAP[customSubject].label;
    startSession({
      title: `${customTrack} ${subjLabel} Özel Test`,
      code: `NR-${customTrack.replace('-', '')}-${String(Math.floor(100 + Math.random() * 899))}`,
      track: customTrack,
      subject: customSubject,
      questions: shuffled,
      durationMinutes: Math.max(5, Math.round(shuffled.length * 1.8)),
      mode: customMode,
    });
  };


  const handleStartBlueprint = (blueprint: typeof EXAM_BLUEPRINTS[number], allowPartial = false) => {
    const statuses = getBlueprintStatus(allQuestions, blueprint);
    const missing = statuses.filter((item) => item.missing > 0);
    if (missing.length > 0 && !allowPartial) {
      setBuilderError(missing.map((item) => `${item.section.title}: ${item.available}/${item.section.questionCount}`).join(' · ') + ' — tam deneme için eksik sorular tamamlanmalı.');
      return;
    }

    const selected = blueprint.sections.flatMap((section) =>
      shuffleArray(getSectionQuestions(allQuestions, blueprint.track, section)).slice(0, section.questionCount)
    );
    const requiredCount = allowPartial
      ? statuses.reduce((sum, item) => sum + Math.min(item.available, item.section.questionCount), 0)
      : blueprint.questionCount;
    if (selected.length === 0 || selected.length !== requiredCount || (!allowPartial && selected.length !== blueprint.questionCount)) {
      setBuilderError('Deneme soru dağılımı doğrulanamadı; sınav güvenli biçimde başlatılmadı.');
      return;
    }

    const isPartial = selected.length !== blueprint.questionCount;
    startSession({
      title: isPartial
        ? `${blueprint.title} · Kısmi Havuz Denemesi (${selected.length}/${blueprint.questionCount})`
        : blueprint.title,
      code: isPartial ? `${blueprint.code}-PARTIAL` : blueprint.code,
      track: blueprint.track,
      subject: 'karma',
      questions: selected,
      durationMinutes: isPartial
        ? Math.max(5, Math.round(blueprint.durationMinutes * selected.length / blueprint.questionCount))
        : blueprint.durationMinutes,
      mode: 'sinav',
    });
  };

  const toggleReadingMode = () => {
    if (readingMode) {
      setReadingMode(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
      return;
    }
    setReadingMode(true);
    const root = document.documentElement;
    if (root.requestFullscreen) void root.requestFullscreen().catch(() => undefined);
  };

  useEffect(() => {
    const handleFullscreenChange = () => {
      if (!document.fullscreenElement) setReadingMode(false);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (!readingMode) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [readingMode]);

  const finishCurrentTest = () => {
    if (!activeSession) return;
    let correct = 0;
    let wrong = 0;
    let blank = 0;
    const wrongList: { questionId: string; selectedIndex?: number }[] = [];

    activeSession.questions.forEach((q) => {
      const ans = answers[q.id];
      if (ans === undefined) {
        blank += 1;
      } else if (ans === q.correctIndex) {
        correct += 1;
      } else {
        wrong += 1;
        wrongList.push({ questionId: q.id, selectedIndex: ans });
      }
    });

    const net = calcNet(correct, wrong, activeSession.track);
    const accuracy = activeSession.questions.length > 0
      ? Math.round((correct / activeSession.questions.length) * 100)
      : 0;

    const result: CompletedTest = {
      id: `ct-${Date.now()}`,
      presetTitle: activeSession.title,
      code: activeSession.code,
      track: activeSession.track,
      subject: activeSession.subject,
      date: localDateKey(),
      durationSeconds: elapsedSeconds,
      totalQuestions: activeSession.questions.length,
      correct,
      wrong,
      blank,
      net,
      accuracy,
      questionIds: activeSession.questions.map((q) => q.id),
      answers: { ...answers },
      questionDurations: { ...questionDurations },
      correctAnswers: Object.fromEntries(activeSession.questions.map((question) => [question.id, question.correctIndex])),
    };

    setFinishedResult(result);
    onFinishTest(result, wrongList);
  };

  // Timer tick; attribute each active second to the question currently on screen.
  useEffect(() => {
    if (!activeSession || finishedResult || paused || showPrintPreview) return;
    const activeQuestionId = activeSession.questions[currentIndex]?.id;
    const id = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (activeQuestionId) {
        setQuestionDurations((prev) => ({
          ...prev,
          [activeQuestionId]: (prev[activeQuestionId] ?? 0) + 1,
        }));
      }
      setSecondsLeft((prev) => {
        if (activeSession.mode === 'sinav' && prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return Math.max(0, prev - 1);
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeSession, finishedResult, paused, showPrintPreview, currentIndex]);

  // A timed session is submitted exactly once when its clock reaches zero.
  useEffect(() => {
    if (
      activeSession?.mode === 'sinav' &&
      secondsLeft === 0 &&
      !finishedResult &&
      !paused &&
      !showPrintPreview
    ) {
      finishCurrentTest();
    }
  }, [secondsLeft, activeSession, finishedResult, paused, showPrintPreview, answers, elapsedSeconds]);

  // Keyboard shortcuts during active test
  useEffect(() => {
    if (!activeSession || finishedResult || showPrintPreview) return;
    const q = activeSession.questions[currentIndex];
    if (!q) return;

    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const key = e.key.toLowerCase();
      if (key === 'escape' && readingMode) {
        setReadingMode(false);
        if (document.fullscreenElement) void document.exitFullscreen().catch(() => undefined);
        return;
      }
      if (key === 'arrowright') {
        setCurrentIndex((i) => Math.min(activeSession.questions.length - 1, i + 1));
      } else if (key === 'arrowleft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === 'f') {
        setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
      } else {
        const idx = ['a', 'b', 'c', 'd', 'e'].indexOf(key);
        if (idx !== -1 && idx < q.options.length) {
          setAnswers((prev) => ({ ...prev, [q.id]: idx }));
        }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [activeSession, finishedResult, currentIndex, showPrintPreview, readingMode]);

  // Flush the latest snapshot when the browser backgrounds or closes the page.
  useEffect(() => {
    const flush = () => {
      if (!persistenceReady || !activeSession || finishedResult) return;
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({
          version: 1, session: activeSession, currentIndex, answers, flagged,
          secondsLeft, elapsedSeconds, questionDurations, savedAt: Date.now(),
        }));
      } catch (error) {
        console.error('Sınav kapanış kaydı başarısız:', error);
      }
    };
    window.addEventListener('pagehide', flush);
    window.addEventListener('visibilitychange', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      window.removeEventListener('visibilitychange', flush);
    };
  }, [persistenceReady, storageKey, activeSession, currentIndex, answers, flagged, secondsLeft, elapsedSeconds, questionDurations, finishedResult]);

  const filteredPresets = useMemo(
    () => (filterTrack === 'all' ? TEST_PRESETS : TEST_PRESETS.filter((p) => p.track === filterTrack)),
    [filterTrack],
  );

  // ================= VIEW: PRINTABLE BOOKLET =================
  if (activeSession && showPrintPreview) {
    return (
      <div className="space-y-4 nr-animate-in">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setShowPrintPreview(false)}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Test Ekranına Dön
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              <Printer className="w-4 h-4" /> PDF / Yazdır
            </button>
          </div>
        </div>

        <div className="print-sheet relative overflow-hidden bg-white text-slate-900 border border-slate-200 rounded-xl p-8 sm:p-10 min-h-[700px]">
          <NetRotaWatermark
            style={profile.watermarkStyle === 'off' ? 'seal-center' : profile.watermarkStyle}
            opacity={Math.max(0.08, profile.watermarkOpacity)}
            code={activeSession.code}
          />
          <div className="relative z-10 space-y-6">
            {/* Booklet header */}
            <div className="flex items-start justify-between gap-6 border-b-2 border-slate-900 pb-4">
              <div>
                <div className="font-mono text-xs text-blue-800 font-semibold tracking-wider">
                  {EXAM_TRACK_INFO[activeSession.track].label} · RESMİ TEST KİTAPÇIĞI
                </div>
                <h1 className="font-display text-2xl font-bold text-slate-900 mt-1">
                  {activeSession.title}
                </h1>
                <div className="text-xs text-slate-600 mt-1.5">
                  Öğrenci: {profile.fullName} · Tarih: {new Date().toLocaleDateString('tr-TR')} · Süre: {activeSession.durationMinutes} dk · {activeSession.questions.length} Soru
                </div>
              </div>
              <NetRotaCornerSeal code={activeSession.code} />
            </div>

            {/* Questions grid */}
            <div className="space-y-6">
              {activeSession.questions.map((q, idx) => (
                <div key={q.id} className="print-break-inside-avoid border-b border-slate-200 pb-5 last:border-b-0">
                  <div className="text-xs text-slate-500 font-mono mb-1">
                    Soru {idx + 1} · {SUBJECT_MAP[q.subject].label} · {q.topicLabel} · {q.difficulty}
                  </div>
                  {q.passage && (
                    <p className="text-sm text-slate-700 bg-slate-50/90 border border-slate-200 rounded-lg p-3 mb-2 leading-relaxed italic">
                      {q.passage}
                    </p>
                  )}
                  <QuestionVisualView visual={q.visual} />
                  <p className="text-sm font-medium text-slate-900 leading-relaxed mb-2.5">
                    {q.stem}
                  </p>
                  <QuestionMetadata question={q} />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-sm text-slate-800">
                    {q.options.map((opt, oIdx) => (
                      <div key={oIdx} className="flex items-start gap-2">
                        <span className="font-mono font-semibold text-blue-800 shrink-0">
                          {OPTION_LETTERS[oIdx]})
                        </span>
                        <span>{opt}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Answer key footer */}
            <div className="print-break-inside-avoid pt-4 border-t border-slate-300 flex flex-wrap items-center justify-between gap-4">
              <div className="font-mono text-xs text-slate-600">
                Cevap Anahtarı:{' '}
                {activeSession.questions
                  .map((q, i) => `${i + 1}-${OPTION_LETTERS[q.correctIndex]}`)
                  .join('  ')}
              </div>
              <div className="font-display text-xs font-bold tracking-[0.2em] text-blue-900">
                NETROTA STUDIO
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ================= VIEW: FINISHED RESULT CERTIFICATE =================
  if (activeSession && finishedResult) {
    const wrongAdded = finishedResult.wrong + finishedResult.blank;
    return (
      <div className="space-y-6 nr-animate-in">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => {
              setActiveSession(null);
              setFinishedResult(null);
            }}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Test Merkezine Dön
          </button>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Sonuç Belgesi Yazdır
            </button>
            <button
              onClick={() => startSession(activeSession)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Tekrar Çöz
            </button>
          </div>
        </div>

        {/* Stamped Certificate Card */}
        <section className="print-sheet relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-6 sm:p-8">
          <NetRotaWatermark
            style={profile.watermarkStyle === 'off' ? 'seal-center' : profile.watermarkStyle}
            opacity={Math.max(0.08, profile.watermarkOpacity)}
            code={finishedResult.code}
          />
          <div className="relative z-10 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
              <div>
                <div className="text-xs font-mono text-blue-700 dark:text-blue-400">
                  {EXAM_TRACK_INFO[finishedResult.track].label} · SONUÇ DEĞERLENDİRME BELGESİ
                </div>
                <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white mt-1">
                  {finishedResult.presetTitle}
                </h1>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
                  {profile.fullName} · {new Date(finishedResult.date).toLocaleDateString('tr-TR')} · Süre: {formatTimer(finishedResult.durationSeconds)}
                </div>
              </div>
              <NetRotaCornerSeal code={finishedResult.code} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white/80 dark:bg-slate-900/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Net</div>
                <div className="font-mono text-2xl font-semibold text-blue-700 dark:text-blue-400 tabular-nums mt-1">
                  {finishedResult.net}
                </div>
              </div>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white/80 dark:bg-slate-900/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Doğru</div>
                <div className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1">
                  {finishedResult.correct}
                </div>
              </div>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white/80 dark:bg-slate-900/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Yanlış</div>
                <div className="font-mono text-2xl font-semibold text-rose-700 dark:text-rose-400 tabular-nums mt-1">
                  {finishedResult.wrong}
                </div>
              </div>
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white/80 dark:bg-slate-900/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Boş</div>
                <div className="font-mono text-2xl font-semibold text-amber-700 dark:text-amber-400 tabular-nums mt-1">
                  {finishedResult.blank}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1 border border-slate-200 dark:border-slate-800 rounded-lg p-4 bg-white/80 dark:bg-slate-900/60">
                <div className="text-xs text-slate-500 dark:text-slate-400">Başarı</div>
                <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-1">
                  %{finishedResult.accuracy}
                </div>
              </div>
            </div>

            {wrongAdded > 0 && (
              <div className="text-xs text-slate-600 dark:text-slate-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-lg px-4 py-2.5">
                Yanlış veya boş bırakılan <strong className="font-semibold">{wrongAdded} soru</strong> otomatik olarak Hata Defteri’ne eklendi.
              </div>
            )}

            {/* Answer Review */}
            <div className="space-y-4 pt-2">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Soru Bazlı Çözüm İncelemesi
              </h2>
              {activeSession.questions.map((q, idx) => {
                const userAns = finishedResult.answers[q.id];
                const isCorrect = userAns === q.correctIndex;
                const isBlank = userAns === undefined;
                return (
                  <div
                    key={q.id}
                    className="print-break-inside-avoid rounded-lg border border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/50 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        Soru {idx + 1} · {SUBJECT_MAP[q.subject].label} · {q.topicLabel}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isCorrect
                            ? 'text-emerald-700 dark:text-emerald-400'
                            : isBlank
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isCorrect ? (
                          <><CheckCircle2 className="w-3.5 h-3.5" /> Doğru</>
                        ) : isBlank ? (
                          <>Boş bırakıldı</>
                        ) : (
                          <><XCircle className="w-3.5 h-3.5" /> Yanlış ({OPTION_LETTERS[userAns]})</>
                        )}
                      </span>
                    </div>
                    {q.passage && <div className="rounded-lg bg-slate-50 dark:bg-slate-900/70 p-3 text-xs leading-relaxed text-slate-700 dark:text-slate-300">{q.passage}</div>}
                    <p className="text-sm font-medium text-slate-900 dark:text-white leading-relaxed">
                      {q.stem}
                    </p>
                    <div className="text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        Doğru Cevap: {OPTION_LETTERS[q.correctIndex]}) {q.options[q.correctIndex]}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed bg-slate-50 dark:bg-slate-900 rounded p-2.5 border border-slate-100 dark:border-slate-800">
                      {q.explanation}
                    </p>
                    {q.optionExplanations && (
                      <div className="space-y-1.5">
                        <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">Seçenek bazlı inceleme</div>
                        {q.optionExplanations.map((note, optionIndex) => (
                          <div key={optionIndex} className={`flex items-start gap-2 rounded-md px-3 py-2 text-[11px] leading-relaxed ${optionIndex === q.correctIndex ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/35 dark:text-emerald-200' : 'bg-slate-50 text-slate-600 dark:bg-slate-900/70 dark:text-slate-400'}`}>
                            <span className="font-mono font-bold shrink-0">{OPTION_LETTERS[optionIndex]}</span>
                            <span>{note}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>
    );
  }

  // ================= VIEW: ACTIVE EXAM ENGINE WITH BIG-N STAMP =================
  if (activeSession) {
    const q = activeSession.questions[currentIndex];
    const calibratedDifficulty = getCalibratedDifficulty(q, state.completedTests);
    const selectedOpt = answers[q.id];
    const answeredCount = Object.values(answers).filter((v) => v !== undefined).length;
    const isPracticeRevealed = activeSession.mode === 'alistirma' && selectedOpt !== undefined;
    const reinforcementQuestions = isPracticeRevealed && selectedOpt !== q.correctIndex
      ? getReinforcementQuestions(q, allQuestions, 3)
      : [];

    return (
      <div className={readingMode ? 'fixed inset-0 z-[100] min-h-screen overflow-y-auto bg-[#f3f0e8] dark:bg-[#09111f] px-3 py-3 sm:px-6 sm:py-5' : 'space-y-4 nr-animate-in'}>
        {/* Exam top action strip */}
        <div className={`test-session-toolbar sticky top-0 z-30 flex flex-wrap items-center justify-between gap-3 ${readingMode ? 'max-w-[1100px] mx-auto bg-[#fbfaf6] dark:bg-[#111a2e] border-[#e3dfd5] dark:border-slate-700 shadow-sm' : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-slate-800'} border rounded-xl px-4 py-3`}>
          <div className="min-w-0">
            <div className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              {activeSession.code} · {activeSession.track} · {activeSession.mode === 'sinav' ? 'Sınav Modu' : 'Alıştırma Modu'}
            </div>
            <div className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-white truncate">
              {activeSession.title}
            </div>
          </div>

          <div className="flex w-full sm:w-auto flex-wrap items-center justify-end gap-2 shrink-0">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
              <Clock className="w-4 h-4 text-blue-700 dark:text-blue-400" />
              {formatTimer(activeSession.mode === 'sinav' ? secondsLeft : elapsedSeconds)}
            </div>
            <span role="status" aria-live="polite" className={`text-[10px] font-medium ${saveStatus === 'error' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
              {saveStatus === 'error' ? 'Kayıt başarısız' : 'Otomatik kaydediliyor'}
            </span>
            <button
              onClick={() => setPaused((p) => !p)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              title={paused ? 'Devam Et' : 'Duraklat'}
              aria-label={paused ? 'Devam Et' : 'Duraklat'}
            >
              {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={toggleReadingMode}
              aria-pressed={readingMode}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border whitespace-nowrap cursor-pointer transition-colors ${readingMode ? 'bg-blue-700 text-white border-blue-700' : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'}`}
            >
              {readingMode ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
              {readingMode ? 'Okumadan çık' : 'Tam ekran okuma'}
            </button>
            {readingMode && (
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-1.5 py-1">
                <button type="button" onClick={() => setReadingTextSize((size) => Math.max(16, size - 1))} className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Metni küçült"><Minus className="w-3.5 h-3.5" /></button>
                <span className="min-w-8 text-center text-[11px] font-mono text-slate-500 dark:text-slate-400">{readingTextSize}px</span>
                <button type="button" onClick={() => setReadingTextSize((size) => Math.min(25, size + 1))} className="p-1.5 rounded text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Metni büyüt"><Plus className="w-3.5 h-3.5" /></button>
              </div>
            )}
            <button
              onClick={() => setShowPrintPreview(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Kitapçık
            </button>
            <button
              onClick={finishCurrentTest}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              Testi Bitir
            </button>
          </div>
        </div>

        {readingMode && (
          <div className="max-w-[1100px] mx-auto px-1 pt-3">
            <div className="h-1.5 rounded-full bg-[#e7e2d8] dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-700 dark:bg-blue-400 transition-[width] duration-300"
                style={{ width: `${((currentIndex + 1) / activeSession.questions.length) * 100}%` }}
              />
            </div>
            <div className="flex justify-between gap-3 pt-2 text-[10px] uppercase tracking-[0.16em] font-semibold text-slate-500 dark:text-slate-400">
              <span>Okuma odağı</span>
              <span className="font-mono tabular-nums normal-case tracking-normal">{currentIndex + 1} / {activeSession.questions.length}</span>
            </div>
          </div>
        )}
        <div className={readingMode ? 'grid grid-cols-1 gap-4 max-w-[1100px] mx-auto pt-4' : 'grid grid-cols-1 lg:grid-cols-12 gap-5 items-start'}>
          {/* Main Stamped Question Paper Sheet */}
          <div className={readingMode ? 'w-full relative rounded-2xl border border-[#e2ddd2] dark:border-slate-700 bg-[#fffdf8] dark:bg-[#111a2e] p-4 sm:p-8 lg:p-10 min-h-[70vh] shadow-[0_16px_50px_rgba(35,40,50,0.08)] flex flex-col justify-between' : 'lg:col-span-9 relative min-w-0 overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4 sm:p-6 lg:p-8 min-h-[400px] flex flex-col justify-between'}>
            {/* BIG N NETROTA WATERMARK STAMP */}
            {!readingMode && <NetRotaWatermark
              style={profile.watermarkStyle}
              opacity={profile.watermarkOpacity}
              code={activeSession.code}
            />}

            <div className="relative z-10 space-y-5">
              {/* Sheet header row */}
              <div className="flex items-start justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                    Soru {currentIndex + 1} / {activeSession.questions.length} · {SUBJECT_MAP[q.subject].label} · {q.topicLabel} · {calibratedDifficulty.difficulty}
                    {calibratedDifficulty.calibrated ? ' · Öğrenci başarı oranı: %' + Math.round((calibratedDifficulty.successRate ?? 0) * 100) + ' (' + calibratedDifficulty.attempts + ' yanıt)' : ''}
                  </div>
                  <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                    Kısayollar: A–E şık seç · ← → gezin · F işaretle
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setFlagged((prev) => ({ ...prev, [q.id]: !prev[q.id] }))}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                      flagged[q.id]
                        ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{flagged[q.id] ? 'İşaretli' : 'İşaretle'}</span>
                  </button>
                  {!readingMode && profile.showCornerSeal && <NetRotaCornerSeal code={activeSession.code} compact />}
                </div>
              </div>

              {paused ? (
                <div className="py-20 text-center space-y-3">
                  <div className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Sınav Duraklatıldı
                  </div>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Hazır olduğunuzda kaldığınız sorudan devam edebilirsiniz.
                  </p>
                  <button
                    onClick={() => setPaused(false)}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-blue-700 text-white cursor-pointer"
                  >
                    <Play className="w-4 h-4" /> Devam Et
                  </button>
                </div>
              ) : (
                <>
                  {q.passage && (
                    <div
                      style={readingMode ? { fontSize: `${readingTextSize}px`, lineHeight: 1.9 } : undefined}
                      className={readingMode ? "rounded-xl border border-[#e6e0d4] dark:border-slate-700 bg-[#f8f5ee] dark:bg-slate-900/80 p-5 sm:p-7 font-serif text-slate-800 dark:text-slate-200 leading-relaxed whitespace-pre-line" : "rounded-lg border border-slate-200/80 dark:border-slate-700/80 bg-slate-50/85 dark:bg-slate-900/75 p-4 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"}
                    >
                      {q.passage}
                    </div>
                  )}
                  <QuestionVisualView visual={q.visual} />

                  <p
                    style={readingMode ? { fontSize: `${readingTextSize + 1}px`, lineHeight: 1.85 } : undefined}
                    className={readingMode ? "font-serif font-semibold text-slate-900 dark:text-white leading-relaxed tracking-[0.005em]" : "text-base sm:text-[17px] font-medium text-slate-900 dark:text-white leading-relaxed"}
                  >
                    {q.stem}
                  </p>
                  <QuestionMetadata question={q} />

                  {/* Options */}
                  <div className="space-y-2.5 pt-1">
                    {q.options.map((opt, idx) => {
                      const isSelected = selectedOpt === idx;
                      const isCorrectOpt = idx === q.correctIndex;

                      let btnStyle =
                        'border-slate-200 dark:border-slate-700 bg-white/85 dark:bg-slate-900/65 hover:border-blue-500/60 hover:bg-blue-50/40 dark:hover:bg-blue-950/30 text-slate-800 dark:text-slate-100';
                      if (isPracticeRevealed) {
                        if (isCorrectOpt) {
                          btnStyle =
                            'border-emerald-600 bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                        } else if (isSelected && !isCorrectOpt) {
                          btnStyle =
                            'border-rose-600 bg-rose-50/90 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                        }
                      } else if (isSelected) {
                        btnStyle =
                          'border-blue-700 bg-blue-50/90 dark:bg-blue-950/50 text-blue-950 dark:text-blue-50 ring-1 ring-blue-700/30';
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.id]: prev[q.id] === idx && activeSession.mode === 'sinav' ? undefined : idx,
                            }))
                          }
                          className={`w-full text-left flex items-start gap-3.5 px-4 py-3 rounded-lg border transition-colors cursor-pointer ${btnStyle}`}
                        >
                          <span
                            className={`w-7 h-7 rounded-md flex items-center justify-center font-mono text-xs font-semibold shrink-0 border ${
                              isSelected
                                ? 'bg-blue-700 text-white border-blue-700'
                                : 'border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-800'
                            }`}
                          >
                            {OPTION_LETTERS[idx]}
                          </span>
                          <span style={readingMode ? { fontSize: `${readingTextSize}px`, lineHeight: 1.7 } : undefined} className="text-sm leading-relaxed pt-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {isPracticeRevealed && (
                    <section className="rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/30 p-4 sm:p-5 space-y-3">
                      {selectedOpt !== q.correctIndex && (
                        <div className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-900 dark:text-amber-200">
                          <strong>Kişisel ipucu:</strong> {personalizedQuestionHint(q, selectedOpt)}
                        </div>
                      )}
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.14em] font-semibold text-blue-700 dark:text-blue-300">Adım adım çözüm</div>
                        {q.explanationSteps?.length ? (
                          <ol className="mt-2 list-decimal pl-5 space-y-1.5 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                            {q.explanationSteps.map((step, index) => <li key={index}>{step}</li>)}
                          </ol>
                        ) : <p className="mt-1 text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{q.explanation}</p>}
                      </div>
                      {q.optionExplanations && (
                        <div className="grid gap-2">
                          <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">Seçeneklerin tek tek değerlendirmesi</div>
                          {q.optionExplanations.map((note, optionIndex) => (
                            <div key={optionIndex} className={`flex items-start gap-2 rounded-lg px-3 py-2 text-xs leading-relaxed ${optionIndex === q.correctIndex ? 'bg-emerald-100/80 text-emerald-950 dark:bg-emerald-950/50 dark:text-emerald-100' : 'bg-white/75 text-slate-700 dark:bg-slate-900/60 dark:text-slate-300'}`}>
                              <span className="font-mono font-bold shrink-0">{OPTION_LETTERS[optionIndex]}</span>
                              <span>{note}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {reinforcementQuestions.length > 0 && (
                        <div className="border-t border-blue-200 dark:border-blue-900/60 pt-3 space-y-2">
                          <div className="text-xs font-semibold text-slate-800 dark:text-slate-100">Bu kazanımı pekiştir</div>
                          <p className="text-xs text-slate-600 dark:text-slate-300">Yanlış yaptığınız soruyla ortak konu/kazanım taşıyan onaylı sorular önerildi.</p>
                          <div className="flex flex-wrap gap-2">
                            {reinforcementQuestions.map((related) => (
                              <span key={related.id} className="text-[10px] rounded-full bg-white/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-700 px-2 py-1 text-slate-600 dark:text-slate-300">{related.topicLabel} · {related.difficulty}</span>
                            ))}
                          </div>
                          <button
                            type="button"
                            onClick={() => startSession({
                              ...activeSession,
                              title: q.topicLabel + ' — Pekiştirme Seti',
                              code: 'NR-PEK-' + String(Math.floor(100 + Math.random() * 899)),
                              questions: prepareBalancedQuestionSet(reinforcementQuestions),
                              durationMinutes: Math.max(5, reinforcementQuestions.length * 2),
                              mode: 'alistirma',
                            })}
                            className="px-3 py-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-xs font-semibold"
                          >
                            Benzer sorularla hemen devam et ({reinforcementQuestions.length})
                          </button>
                        </div>
                      )}
                    </section>
                  )}
                </>
              )}
            </div>

            {/* Bottom nav controls */}
            <div className="relative z-10 flex items-center justify-between gap-3 pt-6 mt-6 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
              >
                <ArrowLeft className="w-4 h-4" /> Önceki
              </button>

              <span className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                {answeredCount} / {activeSession.questions.length} yanıtlandı
              </span>

              {currentIndex < activeSession.questions.length - 1 ? (
                <button
                  onClick={() => setCurrentIndex((i) => i + 1)}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-slate-800 dark:hover:bg-blue-500 cursor-pointer"
                >
                  Sonraki <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={finishCurrentTest}
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 text-white hover:bg-blue-800 cursor-pointer"
                >
                  Sınavı Tamamla
                </button>
              )}
            </div>
          </div>

          {/* Right sidebar optical navigator + stamp control */}
          {!readingMode && <aside className="test-sidepanels lg:col-span-3 space-y-4">
            <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                Optik Soru Listesi
              </div>
              <div className="grid grid-cols-5 gap-2">
                {activeSession.questions.map((item, idx) => {
                  const ans = answers[item.id];
                  const isCurr = idx === currentIndex;
                  const isFlg = flagged[item.id];
                  return (
                    <button
                      key={item.id}
                      onClick={() => setCurrentIndex(idx)}
                      className={`h-9 rounded-lg font-mono text-xs font-semibold tabular-nums transition-colors relative border cursor-pointer ${
                        isCurr
                          ? 'border-blue-700 bg-blue-700 text-white'
                          : ans !== undefined
                          ? 'border-emerald-600/40 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {idx + 1}
                      {isFlg && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white dark:border-slate-900" />
                      )}
                    </button>
                  );
                })}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                Boş bırakmak için aynı şıkka tekrar tıklayabilirsiniz.
              </div>
            </div>

            <div className="test-secondary-settings bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                NetRota Damga Ayarı
              </div>
              <select
                aria-label="Damga stili"
                value={profile.watermarkStyle}
                onChange={(e) => onUpdateWatermark({ watermarkStyle: e.target.value as WatermarkStyle })}
                className="w-full text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-2 cursor-pointer"
              >
                <option value="tiled-pattern">Büyük N + Desenli Damga</option>
                <option value="seal-center">Yalnızca Büyük N Mühür</option>
                <option value="corner-badge">Köşe N Damgası</option>
                <option value="off">Damgayı Gizle</option>
              </select>
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 mb-1">
                  <span>Damga yoğunluğu</span>
                  <span className="font-mono tabular-nums">%{Math.round(profile.watermarkOpacity * 100)}</span>
                </div>
                <input
                  type="range"
                  min={0.04}
                  max={0.22}
                  step={0.01}
                  value={profile.watermarkOpacity}
                  onChange={(e) => onUpdateWatermark({ watermarkOpacity: Number(e.target.value) })}
                  className="w-full accent-blue-700 cursor-pointer"
                />
              </div>
            </div>

            <button
              onClick={() => setActiveSession(null)}
              className="w-full py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer"
            >
              Sınavdan Çık
            </button>
          </aside>}
        </div>
      </div>
    );
  }

  // ================= VIEW: TEST CENTER LOBBY =================
  return (
    <div className="space-y-6 nr-animate-in">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Test Merkezi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Tüm testlerde büyük N NetRota damgası · {allQuestions.filter((question) => isQuestionPublishable(question)).length} akademik doğrulaması tamamlanmış soru · {allQuestions.filter((question) => question.reviewStatus === 'pending').length} editör kontrolünde · Yazdırılabilir kitapçık desteği
          </p>
        </div>
        <NetRotaCornerSeal code="DAMGALI" compact />
      </div>

      {/* Custom Test Builder Card with live big-N watermark preview */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 sm:p-6">
        <NetRotaWatermark
          style={profile.watermarkStyle}
          opacity={Math.min(0.1, profile.watermarkOpacity)}
          code="NR-ÖZEL"
        />
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Özel Damgalı Test Oluştur
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Sınav türü, ders, zorluk ve moda göre anında NetRota mühürlü deneme hazırlayın
              </p>
            </div>
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                onClick={() => setCustomMode('sinav')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  customMode === 'sinav'
                    ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Sınav Modu
              </button>
              <button
                onClick={() => setCustomMode('alistirma')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  customMode === 'alistirma'
                    ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                Alıştırma Modu
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3 items-end">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Sınav</label>
              <select
                value={customTrack}
                onChange={(e) => setCustomTrack(e.target.value as ExamTrack)}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="YKS-TYT">YKS — TYT</option>
                <option value="YKS-AYT">YKS — AYT</option>
                <option value="LGS">LGS</option>
                <option value="KPSS">KPSS</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Ders</label>
              <select
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value as SubjectId | 'karma')}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="karma">Karma (Tümü)</option>
                {SUBJECTS.filter((s) => s.tracks.includes(customTrack)).map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Konu</label>
              <select
                value={customTopic}
                onChange={(e) => setCustomTopic(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="all">Tüm konular</option>
                {availableTopics.map((topic) => (
                  <option key={topic.id} value={topic.id}>{topic.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Zorluk</label>
              <select
                value={customDifficulty}
                onChange={(e) => setCustomDifficulty(e.target.value as Difficulty | 'Karma')}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="Karma">Karma</option>
                <option value="Kolay">Kolay</option>
                <option value="Orta">Orta</option>
                <option value="Zor">Zor</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Soru sayısı</label>
              <select
                value={customCount}
                onChange={(e) => setCustomCount(Number(e.target.value))}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white font-mono tabular-nums"
              >
                {customCountOptions.map((count) => (
                  <option key={count} value={count}>{count} Soru</option>
                ))}
              </select>
            </div>

            <button
              disabled={customPool.length === 0 || customPool.length < customCount}
              onClick={handleBuildCustomTest}
              className="w-full py-2.5 px-4 rounded-lg bg-blue-700 hover:bg-blue-800 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Testi Başlat
            </button>
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            Seçilen filtrelerde {customPool.length} onaylı soru bulundu.
          </p>
          {builderError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{builderError}</p>
          )}
        </div>
      </section>

      {/* Preset Test Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Hazır Deneme ve Tarama Setleri
          </h2>
          <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
            {(['all', 'YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS'] as const).map((t) => (
              <button
                key={t}
                onClick={() => setFilterTrack(t)}
                className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                  filterTrack === t
                    ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                {t === 'all' ? 'Tümü' : t}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredPresets.map((preset) => (
            <div
              key={preset.id}
              className="relative overflow-hidden bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-blue-500/50 transition-colors"
            >
              {/* Subtle card corner N mark */}
              <span
                aria-hidden="true"
                className="pointer-events-none select-none font-display font-bold text-[110px] leading-none text-blue-900/[0.04] dark:text-blue-200/[0.05] absolute -right-3 -bottom-5"
              >
                N
              </span>
              <div className="relative z-10 space-y-2">
                <div className="text-xs font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                  {preset.code} · {preset.track} · {preset.difficulty}
                </div>
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  {preset.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {preset.subtitle}
                </p>
              </div>
              <div className="relative z-10 space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {preset.questionCount} soru · {preset.durationMinutes} dk
                  </span>
                  <button
                    disabled={allQuestions.filter((q) => isQuestionPublishable(q) && !q.isCustom && q.track === preset.track && (preset.subject === 'karma' || q.subject === preset.subject)).length < preset.questionCount}
                    onClick={() => handleStartPreset(preset)}
                    className="px-3.5 py-1.5 text-xs font-medium rounded-lg bg-slate-900 dark:bg-blue-600 text-white hover:bg-blue-700 dark:hover:bg-blue-500 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Başlat
                  </button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Havuz: {allQuestions.filter((q) => isQuestionPublishable(q) && !q.isCustom && q.track === preset.track && (preset.subject === 'karma' || q.subject === preset.subject)).length}/{preset.questionCount} onaylı soru
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Full exam blueprints and transparent partial simulations */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Sınav dağılımına uygun denemeler
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Tam denemeler yalnızca her bölümün soru kotası karşılandığında açılır. Eksik havuzlarda mevcut sorularla kısmi simülasyon başlatabilirsiniz.
          </p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {blueprintCards.map(({ blueprint, sections, available, ready }) => (
            <article key={blueprint.id} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white">{blueprint.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{blueprint.description}</p>
                </div>
                <span className={`text-[11px] font-medium rounded-full px-2 py-1 ${ready ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300' : 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300'}`}>
                  {ready ? 'Tam deneme hazır' : 'Soru havuzu eksik'}
                </span>
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300">
                {available}/{blueprint.questionCount} onaylı soru · {blueprint.durationMinutes} dk tam sınav süresi
              </div>
              <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full rounded-full bg-blue-600" style={{ width: `${Math.min(100, available / blueprint.questionCount * 100)}%` }} />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1">
                {sections.map(({ section, available: sectionAvailable }) => (
                  <div key={section.id} className="flex justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <span className="truncate">{section.title}</span>
                    <span className="font-mono tabular-nums shrink-0">{sectionAvailable}/{section.questionCount}</span>
                  </div>
                ))}
              </div>
              {blueprint.note && <p className="text-[11px] text-slate-500 dark:text-slate-400">{blueprint.note}</p>}
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  disabled={!ready}
                  onClick={() => handleStartBlueprint(blueprint)}
                  className="px-3 py-2 rounded-lg bg-blue-700 text-white text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-800"
                >
                  Tam denemeyi başlat
                </button>
                <button
                  disabled={available === 0}
                  onClick={() => handleStartBlueprint(blueprint, true)}
                  className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  Mevcut havuzla kısmi deneme
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Past Completed Tests Table */}
      {state.completedTests.length > 0 && (
        <section className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Tamamlanan Test Geçmişi
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="py-3 px-5 font-medium">Test</th>
                  <th className="py-3 px-3 font-medium">Kod</th>
                  <th className="py-3 px-3 font-medium">Tarih</th>
                  <th className="py-3 px-3 font-medium text-right">D / Y / B</th>
                  <th className="py-3 px-3 font-medium text-right">Net</th>
                  <th className="py-3 px-5 font-medium text-right">Başarı</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {[...state.completedTests].reverse().map((ct) => (
                  <tr key={ct.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-5 font-medium text-slate-900 dark:text-white whitespace-nowrap">
                      {ct.presetTitle}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                      {ct.code}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(ct.date).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-right tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {ct.correct} / {ct.wrong} / {ct.blank}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-semibold text-right tabular-nums text-blue-700 dark:text-blue-400 whitespace-nowrap">
                      {ct.net}
                    </td>
                    <td className="py-3 px-5 font-mono text-xs text-right tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      %{ct.accuracy}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
};
