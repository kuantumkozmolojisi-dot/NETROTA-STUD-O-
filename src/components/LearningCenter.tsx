import React, { useMemo, useState } from 'react';
import {
  Activity,
  BookOpen,
  Brain,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock3,
  GraduationCap,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { AppState, Question, ReviewRating, SubjectId } from '../types';
import { SUBJECT_MAP, TOPICS } from '../data/topics';
import { localDateKey } from '../learning/engine';
import { NetTrendLineChart } from './Charts';

interface LearningCenterProps {
  state: AppState;
  allQuestions: Question[];
  onRateReview: (questionId: string, rating: ReviewRating) => void;
  onStartTopicTest: (track: AppState['profile']['targetExam'], subject: SubjectId, topicId: string, topicTitle: string) => void;
}

type TabId = 'overview' | 'review' | 'cards' | 'analytics';
type TopicMetric = {
  topicId: string;
  track: Question['track'];
  subject: SubjectId;
  title: string;
  correct: number;
  wrong: number;
  blank: number;
  seconds: number;
  timeSamples: number;
};

const RATING_LABELS: { id: ReviewRating; label: string; detail: string; style: string }[] = [
  { id: 'again', label: 'Tekrar', detail: 'Zorlandım', style: 'border-rose-200 text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/40' },
  { id: 'hard', label: 'Zor', detail: 'Hatırladım ama zorlandım', style: 'border-amber-200 text-amber-700 hover:bg-amber-50 dark:border-amber-900 dark:text-amber-300 dark:hover:bg-amber-950/40' },
  { id: 'good', label: 'İyi', detail: 'Doğru hatırladım', style: 'border-blue-200 text-blue-700 hover:bg-blue-50 dark:border-blue-900 dark:text-blue-300 dark:hover:bg-blue-950/40' },
  { id: 'easy', label: 'Kolay', detail: 'Hemen hatırladım', style: 'border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40' },
];

function dateStart(daysAgo: number): Date {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() - daysAgo);
  return date;
}

function dateValue(value: string): Date {
  return new Date(value.length === 10 ? value + 'T12:00:00' : value);
}

function average(values: number[]): number {
  return values.length ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(2)) : 0;
}

export const LearningCenter: React.FC<LearningCenterProps> = ({
  state,
  allQuestions,
  onRateReview,
  onStartTopicTest,
}) => {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [activeCardIndex, setActiveCardIndex] = useState(0);
  const [cardRevealed, setCardRevealed] = useState(false);
  const questionsById = useMemo(() => new Map(allQuestions.map((question) => [question.id, question])), [allQuestions]);
  const topicsById = useMemo(() => new Map(TOPICS.map((topic) => [topic.id, topic])), []);

  const topicMetrics = useMemo(() => {
    const metrics = new Map<string, TopicMetric>();
    state.completedTests.forEach((test) => {
      test.questionIds.forEach((questionId) => {
        const question = questionsById.get(questionId);
        if (!question) return;
        const key = question.topicId ?? `${question.track}-${question.subject}-${question.topicLabel}`;
        const topic = question.topicId ? topicsById.get(question.topicId) : undefined;
        const current = metrics.get(key) ?? {
          topicId: question.topicId ?? key,
          track: question.track,
          subject: question.subject,
          title: topic?.title ?? question.topicLabel,
          correct: 0,
          wrong: 0,
          blank: 0,
          seconds: 0,
          timeSamples: 0,
        };
        const answer = test.answers[questionId];
        if (answer === undefined) current.blank += 1;
        else if (answer === question.correctIndex) current.correct += 1;
        else current.wrong += 1;
        const duration = test.questionDurations?.[questionId];
        if (typeof duration === 'number' && duration > 0) {
          current.seconds += duration;
          current.timeSamples += 1;
        }
        metrics.set(key, current);
      });
    });
    return Array.from(metrics.values()).map((item) => {
      const total = item.correct + item.wrong + item.blank;
      return {
        ...item,
        total,
        accuracy: total ? Math.round((item.correct / total) * 100) : 0,
        averageSeconds: item.timeSamples ? Math.round(item.seconds / item.timeSamples) : null,
      };
    });
  }, [state.completedTests, questionsById, topicsById]);

  const outcomeMetrics = useMemo(() => {
    const metrics = new Map<string, {
      outcome: string; topic: string; subject: SubjectId; correct: number; wrong: number; blank: number;
      seconds: number; timeSamples: number;
    }>();
    state.completedTests.forEach((test) => {
      if (test.track !== state.profile.targetExam) return;
      test.questionIds.forEach((questionId) => {
        const question = questionsById.get(questionId);
        if (!question) return;
        const topic = question.topicId ? topicsById.get(question.topicId)?.title : question.topicLabel;
        const outcomes = question.learningOutcomes ?? [];
        if (!outcomes.length) return;
        const answer = test.answers[questionId];
        const duration = test.questionDurations?.[questionId];
        const topicKey = question.topicId ?? topic ?? question.topicLabel;
        [...new Set(outcomes)].forEach((outcome) => {
          const key = `${question.track}:${question.subject}:${topicKey}:${outcome}`;
          const current = metrics.get(key) ?? {
            outcome, topic: topic ?? question.topicLabel, subject: question.subject,
            correct: 0, wrong: 0, blank: 0, seconds: 0, timeSamples: 0,
          };
          if (answer === undefined) current.blank += 1;
          else if (answer === question.correctIndex) current.correct += 1;
          else current.wrong += 1;
          if (typeof duration === 'number' && duration > 0) {
            current.seconds += duration;
            current.timeSamples += 1;
          }
          metrics.set(key, current);
        });
      });
    });
    return Array.from(metrics.values()).map((item) => {
      const total = item.correct + item.wrong + item.blank;
      return { ...item, total, accuracy: total ? Math.round((item.correct / total) * 100) : 0,
        averageSeconds: item.timeSamples ? Math.round(item.seconds / item.timeSamples) : null };
    }).sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
  }, [state.completedTests, state.profile.targetExam, questionsById, topicsById]);

  const currentTrackTopics = useMemo(
    () => TOPICS.filter((topic) => topic.track === state.profile.targetExam),
    [state.profile.targetExam],
  );
  const trackMetrics = useMemo(
    () => topicMetrics.filter((metric) => metric.track === state.profile.targetExam),
    [topicMetrics, state.profile.targetExam],
  );
  const weakTopics = useMemo(
    () => [...trackMetrics].filter((metric) => metric.total > 0).sort((a, b) => a.accuracy - b.accuracy || b.total - a.total).slice(0, 5),
    [trackMetrics],
  );

  const orderedTrackTopics = useMemo(() => [...currentTrackTopics].sort((a, b) => {
    const left = trackMetrics.find((metric) => metric.topicId === a.id);
    const right = trackMetrics.find((metric) => metric.topicId === b.id);
    if (left && right) return left.accuracy - right.accuracy || right.total - left.total;
    if (left) return -1;
    if (right) return 1;
    return a.order - b.order;
  }), [currentTrackTopics, trackMetrics]);

  const todayKey = localDateKey();
  const reviewCards = useMemo(() => Object.values(state.reviewProgress ?? {})
    .map((progress) => ({ progress, question: questionsById.get(progress.questionId) }))
    .filter((item): item is { progress: NonNullable<typeof item.progress>; question: Question } => Boolean(item.question))
    .sort((a, b) => a.progress.dueAt.localeCompare(b.progress.dueAt)), [state.reviewProgress, questionsById]);
  const dueCards = reviewCards.filter((item) => item.progress.dueAt <= todayKey);
  const upcomingCards = reviewCards.filter((item) => item.progress.dueAt > todayKey);

  const flashcards = useMemo(() => {
    const incorrectOrder = new Map(state.errorBook.map((entry, index) => [entry.questionId, index]));
    return allQuestions
      .filter((question) => question.reviewStatus === 'approved' && question.track === state.profile.targetExam)
      .sort((a, b) => {
        const aWrong = incorrectOrder.has(a.id) ? 0 : 1;
        const bWrong = incorrectOrder.has(b.id) ? 0 : 1;
        return aWrong - bWrong || (incorrectOrder.get(a.id) ?? 0) - (incorrectOrder.get(b.id) ?? 0);
      })
      .slice(0, 30);
  }, [allQuestions, state.errorBook, state.profile.targetExam]);

  const activeCard = flashcards.length ? flashcards[activeCardIndex % flashcards.length] : undefined;

  const aggregateRows = useMemo(() => {
    const testRows = state.completedTests.map((test) => ({
      date: test.date,
      net: test.net,
      correct: test.correct,
      wrong: test.wrong,
      blank: test.blank,
      total: test.totalQuestions,
      durationSeconds: test.durationSeconds,
      label: test.presetTitle,
      track: test.track,
    }));
    const mockRows = state.mockExams.map((exam) => ({
      date: exam.date,
      net: exam.totalNet,
      correct: exam.totalCorrect,
      wrong: exam.totalWrong,
      blank: exam.totalBlank,
      total: exam.totalCorrect + exam.totalWrong + exam.totalBlank,
      durationSeconds: 0,
      label: exam.name,
      track: exam.track,
    }));
    return [...testRows, ...mockRows].sort((a, b) => a.date.localeCompare(b.date));
  }, [state.completedTests, state.mockExams]);

  const currentTrackRows = useMemo(
    () => aggregateRows.filter((row) => row.track === state.profile.targetExam),
    [aggregateRows, state.profile.targetExam],
  );

  const periodSummary = (days: number) => {
    const start = dateStart(days - 1);
    const previousStart = dateStart((days * 2) - 1);
    const previousEnd = dateStart(days);
    const trackRows = aggregateRows.filter((row) => row.track === state.profile.targetExam);
    const current = trackRows.filter((row) => dateValue(row.date) >= start);
    const previous = trackRows.filter((row) => dateValue(row.date) >= previousStart && dateValue(row.date) < previousEnd);
    return {
      count: current.length,
      averageNet: average(current.map((row) => row.net)),
      previousAverageNet: average(previous.map((row) => row.net)),
      netDelta: current.length && previous.length ? Number((average(current.map((row) => row.net)) - average(previous.map((row) => row.net))).toFixed(2)) : null,
      accuracy: current.length ? Math.round((current.reduce((sum, row) => sum + row.correct, 0) / Math.max(1, current.reduce((sum, row) => sum + row.total, 0))) * 100) : 0,
      minutes: Math.round(current.reduce((sum, row) => sum + row.durationSeconds, 0) / 60),
    };
  };
  const week = periodSummary(7);
  const month = periodSummary(30);

  const recommendations = useMemo(() => {
    const result: { title: string; description: string; action?: () => void }[] = [];
    if (dueCards.length) {
      result.push({
        title: `${dueCards.length} tekrar kartı bekliyor`,
        description: 'Önce vadesi gelen kartları çalış. Her karttan sonra hatırlama gücünü işaretle; sonraki tarih buna göre hesaplanır.',
        action: () => setActiveTab('review'),
      });
    }
    const weakest = weakTopics[0];
    if (weakest) {
      const topic = currentTrackTopics.find((item) => item.id === weakest.topicId);
      result.push({
        title: `${weakest.title} konusuna öncelik ver`,
        description: `Son test kayıtlarında ${weakest.correct}/${weakest.total} doğru ve %${weakest.accuracy} başarı görülüyor. ${weakest.averageSeconds === null ? 'Süre verisi henüz oluşmadı.' : `Soru başına ortalama ${weakest.averageSeconds} saniye kullanılmış.`}`,
        action: topic ? () => onStartTopicTest(topic.track, topic.subject, topic.id, topic.title) : undefined,
      });
    }
    const unmeasured = currentTrackTopics.find((topic) =>
      !trackMetrics.some((metric) => metric.topicId === topic.id) &&
      state.topicProgress[topic.id] !== 'tamamlandi',
    );
    if (unmeasured) {
      result.push({
        title: `${unmeasured.title} için seviye ölçümü yap`,
        description: 'Bu konu için kayıtlı bir soru performansı yok. Kısa konu testini çözerek gerçek başarı oranını oluştur.',
        action: () => onStartTopicTest(unmeasured.track, unmeasured.subject, unmeasured.id, unmeasured.title),
      });
    }
    if (!result.length) {
      result.push({
        title: 'Düzenli ölçüm yapmaya devam et',
        description: 'Kısa konu testleri ve denemeler tamamlandıkça öneriler başarı oranı, tekrar tarihi ve soru sürelerine göre yenilenir.',
      });
    }
    return result;
  }, [dueCards.length, weakTopics, currentTrackTopics, trackMetrics, state.topicProgress, onStartTopicTest]);

  const tabs: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Genel Bakış', icon: Brain },
    { id: 'review', label: 'Akıllı Tekrar', icon: RotateCcw },
    { id: 'cards', label: 'Bilgi Kartları', icon: BookOpen },
    { id: 'analytics', label: 'Gelişim Analizi', icon: Activity },
  ];

  const advanceCard = (questionId?: string, rating?: ReviewRating) => {
    if (questionId && rating) onRateReview(questionId, rating);
    setCardRevealed(false);
    setActiveCardIndex((index) => flashcards.length ? (index + 1) % flashcards.length : 0);
  };

  return (
    <div className="space-y-6 nr-animate-in">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-blue-700 dark:text-blue-300">
            <GraduationCap className="h-4 w-4" /> Öğrenme ve öğrenci gelişimi
          </div>
          <h1 className="mt-1 font-display text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">Kişisel Öğrenme Merkezi</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{state.profile.targetExam} · Ölçülen konu başarısı, aralıklı tekrar ve gerçek test geçmişi</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] px-3 py-2 text-xs text-slate-600 dark:text-slate-300">{dueCards.length} tekrar bekliyor</span>
          <span className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] px-3 py-2 text-xs text-slate-600 dark:text-slate-300">{trackMetrics.length}/{currentTrackTopics.length} konu ölçüldü</span>
        </div>
      </header>

      <nav className="flex gap-1 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-1" aria-label="Öğrenme merkezi bölümleri">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${activeTab === tab.id ? 'bg-blue-700 text-white' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`}>
              <Icon className="h-4 w-4" /> {tab.label}
              {tab.id === 'review' && dueCards.length > 0 && <span className={`rounded-full px-1.5 py-0.5 text-[10px] ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>{dueCards.length}</span>}
            </button>
          );
        })}
      </nav>

      {activeTab === 'overview' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Vadesi gelen tekrar</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">{dueCards.length}</div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{upcomingCards.length} kartın tarihi ileride</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Ölçülmüş konu</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">{trackMetrics.length}<span className="text-sm font-normal text-slate-400"> / {currentTrackTopics.length}</span></div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">En az bir test kaydı bulunan konular</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Son 7 gün ortalama net</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">{week.count ? week.averageNet : '—'}</div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{week.count} test / deneme kaydı</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Son 30 gün doğruluk</div>
              <div className="mt-1 font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">%{month.accuracy}</div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">{month.minutes} dk kayıtlı test süresi</div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Öncelikli çalışma önerileri</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Kayıtlı yanlışlar, konu başarısı ve ölçüm eksiklerine göre</p>
                </div>
                <Sparkles className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="mt-4 space-y-3">
                {recommendations.map((item, index) => (
                  <div key={item.title} className="rounded-lg border border-slate-100 dark:border-slate-800 p-3">
                    <div className="flex items-start gap-2">
                      <span className="font-mono text-xs text-blue-700 dark:text-blue-400">0{index + 1}</span>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-semibold text-slate-900 dark:text-white">{item.title}</div>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{item.description}</p>
                        {item.action && <button onClick={item.action} className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-blue-700 hover:text-blue-900 dark:text-blue-300 dark:hover:text-blue-200">Öneriyi uygula <ChevronRight className="h-3.5 w-3.5" /></button>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Konu öğrenme seviyeleri</h2>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Son testlerdeki doğru / toplam soru oranı</p>
                </div>
                <Target className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="mt-4 space-y-3">
                {orderedTrackTopics.slice(0, 6).map((topic) => {
                  const metric = trackMetrics.find((item) => item.topicId === topic.id);
                  const value = metric?.accuracy ?? null;
                  const label = value === null ? 'Ölçülmedi' : value >= 85 ? 'İleri' : value >= 70 ? 'İyi' : value >= 50 ? 'Gelişiyor' : 'Temel tekrar';
                  return (
                    <div key={topic.id}>
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">{topic.title}</span>
                        <span className={value === null ? 'text-slate-400' : value >= 70 ? 'text-emerald-700 dark:text-emerald-400' : 'text-amber-700 dark:text-amber-400'}>{value === null ? label : `${label} · %${value}`}</span>
                      </div>
                      <div className="h-1.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                        <div className="h-full rounded-full bg-blue-600" style={{ width: `${value ?? 0}%` }} />
                      </div>
                      {metric && <div className="mt-1 text-[10px] text-slate-400">{metric.correct} doğru · {metric.wrong} yanlış · {metric.blank} boş</div>}
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        </div>
      )}

      {activeTab === 'review' && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Aralıklı tekrar kuyruğu</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Yanlış cevaplanan sorular otomatik olarak ertesi güne alınır. Hatırlama derecen, bir sonraki aralığı belirler.</p>
            </div>
            <span className="rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800 dark:bg-amber-950/40 dark:text-amber-300">{dueCards.length} bugün / gecikmiş</span>
          </div>
          {reviewCards.length === 0 ? (
            <div className="mt-5 rounded-lg border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600 dark:text-emerald-400" />
              <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">Tekrar kuyruğun boş</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Testlerde yanlış yaptığın sorular burada otomatik planlanacak.</p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-slate-100 dark:divide-slate-800">
              {reviewCards.slice(0, 20).map(({ progress, question }) => {
                const due = progress.dueAt <= todayKey;
                return (
                  <div key={question.id} className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>{SUBJECT_MAP[question.subject].label}</span><span>·</span><span>{question.topicLabel}</span>
                        <span className={due ? 'font-semibold text-amber-700 dark:text-amber-300' : 'text-slate-400'}>{due ? 'Tekrar zamanı' : `Tekrar: ${progress.dueAt}`}</span>
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-800 dark:text-slate-200">{question.stem}</p>
                      <p className="mt-1 text-[10px] text-slate-400">Aralık: {progress.intervalDays} gün · Başarılı tekrar: {progress.repetitions}</p>
                    </div>
                    <button onClick={() => { const index = flashcards.findIndex((card) => card.id === question.id); if (index >= 0) { setActiveCardIndex(index); setCardRevealed(false); setActiveTab('cards'); } }} className="inline-flex shrink-0 items-center justify-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800">
                      Kartı çalış <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          {upcomingCards.length > 0 && <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">İleri tarihli {upcomingCards.length} kartın vadesi geldiğinde tekrar listesinde öne çıkar.</p>}
        </section>
      )}

      {activeTab === 'cards' && (
        <section className="mx-auto max-w-3xl rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5 sm:p-7">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">Bilgi kartları</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Önce cevabı kendin hatırla, sonra açıklamayı aç.</p>
            </div>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{flashcards.length ? activeCardIndex + 1 : 0} / {flashcards.length}</span>
          </div>
          {!activeCard ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">Bu sınav türü için henüz soru kartı bulunmuyor.</div>
          ) : (
            <>
              <button onClick={() => setCardRevealed((value) => !value)} className="mt-5 flex min-h-[250px] w-full flex-col justify-center rounded-2xl border border-slate-200 dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 px-6 py-8 text-left transition-colors hover:border-blue-400">
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-blue-700 dark:text-blue-300">{SUBJECT_MAP[activeCard.subject].label} · {activeCard.topicLabel}</span>
                <span className="mt-4 text-base font-semibold leading-relaxed text-slate-900 dark:text-white">{cardRevealed ? activeCard.options[activeCard.correctIndex] : activeCard.stem}</span>
                {cardRevealed && <span className="mt-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{activeCard.explanation}</span>}
                <span className="mt-6 text-xs text-slate-400">{cardRevealed ? 'Yanıtı gizlemek için dokun' : 'Yanıtı görmek için karta dokun'}</span>
              </button>
              {cardRevealed && (
                <div className="mt-4">
                  <p className="mb-2 text-xs font-semibold text-slate-600 dark:text-slate-300">Bu kartı ne kadar hatırladın?</p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {RATING_LABELS.map((rating) => <button key={rating.id} onClick={() => advanceCard(activeCard.id, rating.id)} className={`rounded-lg border px-2.5 py-2 text-xs font-semibold ${rating.style}`}><span className="block">{rating.label}</span><span className="mt-0.5 block text-[10px] font-normal opacity-75">{rating.detail}</span></button>)}
                  </div>
                </div>
              )}
              <div className="mt-4 flex items-center justify-between">
                <button onClick={() => { setActiveCardIndex((index) => Math.max(0, index - 1)); setCardRevealed(false); }} className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white">Önceki kart</button>
                <button onClick={() => advanceCard()} className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 dark:text-blue-300">Sonraki kart <ChevronRight className="h-3.5 w-3.5" /></button>
              </div>
            </>
          )}
        </section>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {[{ label: 'Haftalık görünüm', stats: week }, { label: 'Aylık görünüm', stats: month }].map((period) => (
              <section key={period.label} className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5">
                <div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-blue-600 dark:text-blue-400" /><h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">{period.label}</h2></div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div><div className="text-xs text-slate-500">Ortalama net</div><div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white">{period.stats.count ? period.stats.averageNet : '—'}</div></div>
                  <div><div className="text-xs text-slate-500">Doğruluk</div><div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white">%{period.stats.accuracy}</div></div>
                  <div><div className="text-xs text-slate-500">Kayıt sayısı</div><div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white">{period.stats.count}</div></div>
                  <div><div className="text-xs text-slate-500">Test süresi</div><div className="mt-1 font-mono text-xl font-semibold text-slate-900 dark:text-white">{period.stats.minutes} dk</div></div>
                </div>
                <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">{period.stats.netDelta === null ? 'Karşılaştırma için önceki dönemde veri yok.' : `Önceki döneme göre ortalama net ${period.stats.netDelta >= 0 ? '+' : ''}${period.stats.netDelta}.`}</div>
              </section>
            ))}
          </div>

          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-5">
            <div className="flex items-center justify-between gap-3">
              <div><h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Gerçek net değişimi</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Tamamlanan testler ve kaydedilen denemelerin kronolojik eğrisi</p></div>
              <TrendingUp className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="mt-4">
              <NetTrendLineChart data={currentTrackRows.slice(-12).map((row) => ({ label: new Date(row.date + 'T12:00:00').toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }), value: row.net }))} height={230} />
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E]">
            <div className="border-b border-slate-100 dark:border-slate-800 p-5"><h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Konu, kazanım ve süre analizi</h2><p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Kazanım etiketi mevcut değilse soru bankasındaki konu etiketi kullanılır. Süre ölçümü yeni tamamlanan testlerde toplanır.</p></div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/70 dark:text-slate-400"><tr><th className="px-4 py-3 font-medium">Konu / kazanım</th><th className="px-3 py-3 font-medium">Ders</th><th className="px-3 py-3 text-right font-medium">D</th><th className="px-3 py-3 text-right font-medium">Y</th><th className="px-3 py-3 text-right font-medium">B</th><th className="px-3 py-3 text-right font-medium">Başarı</th><th className="px-4 py-3 text-right font-medium">Ort. süre</th></tr></thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {topicMetrics.filter((metric) => metric.track === state.profile.targetExam).sort((a, b) => a.accuracy - b.accuracy).map((metric) => <tr key={metric.topicId}><td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{metric.title}</td><td className="px-3 py-3 text-slate-500">{SUBJECT_MAP[metric.subject].label}</td><td className="px-3 py-3 text-right font-mono text-emerald-700 dark:text-emerald-400">{metric.correct}</td><td className="px-3 py-3 text-right font-mono text-rose-700 dark:text-rose-400">{metric.wrong}</td><td className="px-3 py-3 text-right font-mono text-slate-500">{metric.blank}</td><td className="px-3 py-3 text-right font-mono">{metric.accuracy}%</td><td className="px-4 py-3 text-right font-mono text-slate-600 dark:text-slate-300">{metric.averageSeconds === null ? '—' : `${metric.averageSeconds} sn`}</td></tr>)}
                  {topicMetrics.filter((metric) => metric.track === state.profile.targetExam).length === 0 && <tr><td colSpan={7} className="px-4 py-9 text-center text-slate-500">Bu sınav türü için tamamlanmış test kaydı bulunmuyor.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>

          <section className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E]">
            <div className="border-b border-slate-100 dark:border-slate-800 p-5">
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Kazanım bazında performans</h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Soru bankasında tanımlı kazanım etiketleri; doğru, yanlış, boş ve soru başına süre kayıtlarıyla ayrı değerlendirilir.</p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 dark:bg-slate-900/70 dark:text-slate-400">
                  <tr><th className="px-4 py-3 font-medium">Kazanım</th><th className="px-3 py-3 font-medium">Konu</th><th className="px-3 py-3 font-medium">Ders</th><th className="px-3 py-3 text-right font-medium">D / Y / B</th><th className="px-3 py-3 text-right font-medium">Başarı</th><th className="px-4 py-3 text-right font-medium">Ort. süre</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {outcomeMetrics.map((metric) => <tr key={`${metric.subject}-${metric.topic}-${metric.outcome}`}>
                    <td className="px-4 py-3 font-medium text-slate-800 dark:text-slate-200">{metric.outcome}</td>
                    <td className="px-3 py-3 text-slate-500">{metric.topic}</td>
                    <td className="px-3 py-3 text-slate-500">{SUBJECT_MAP[metric.subject].label}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{metric.correct} / {metric.wrong} / {metric.blank}</td>
                    <td className="px-3 py-3 text-right font-mono tabular-nums">{metric.accuracy}%</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums">{metric.averageSeconds === null ? '—' : `${metric.averageSeconds} sn`}</td>
                  </tr>)}
                  {outcomeMetrics.length === 0 && <tr><td colSpan={6} className="px-4 py-9 text-center text-slate-500">Kazanım bazında değerlendirme için henüz tamamlanmış test verisi yok.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </div>
  );
};
