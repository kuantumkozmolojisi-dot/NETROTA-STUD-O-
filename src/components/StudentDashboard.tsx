import React from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Circle,
  ClipboardCheck,
  Clock,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { AppState, NavSection, TestPreset } from '../types';
import { EXAM_TRACK_INFO, SUBJECT_MAP, TOPICS } from '../data/topics';
import { TEST_PRESETS } from '../data/questions';
import { getDaysUntil } from '../data/seed';
import { NetTrendLineChart, WeeklyBarChart } from './Charts';
import { NetRotaCornerSeal } from './NetRotaWatermark';
import heroBanner from '../assets/images/netrota_study_banner_1797769861303.jpg';

interface StudentDashboardProps {
  state: AppState;
  onNavigate: (section: NavSection) => void;
  onStartPreset: (preset: TestPreset) => void;
  onToggleStudyBlock: (id: string) => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({
  state,
  onNavigate,
  onStartPreset,
  onToggleStudyBlock,
}) => {
  const { profile, topicProgress, completedTests, mockExams, errorBook, studyBlocks } = state;
  const daysLeft = getDaysUntil(profile.examDate);
  const trackInfo = EXAM_TRACK_INFO[profile.targetExam];

  const trackTopics = TOPICS.filter((t) => t.track === profile.targetExam);
  const completedTopicsCount = trackTopics.filter((t) => topicProgress[t.id] === 'tamamlandi').length;
  const topicPct = trackTopics.length > 0 ? Math.round((completedTopicsCount / trackTopics.length) * 100) : 0;

  const weeklyTotal = profile.weeklySolvedHistory.reduce((sum, d) => sum + d.solved, 0);
  const todayLabel = (['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'] as const)[new Date().getDay()];
  const todaySolved = profile.weeklySolvedHistory.find((item) => item.day === todayLabel)?.solved ?? 0;
  const dailyPct = Math.min(100, Math.round((todaySolved / Math.max(1, profile.dailyQuestionGoal)) * 100));

  const latestMock = mockExams[mockExams.length - 1];
  const prevMock = mockExams[mockExams.length - 2];
  const mockDelta = latestMock && prevMock ? Number((latestMock.totalNet - prevMock.totalNet).toFixed(2)) : 0;

  const openErrors = errorBook.filter((e) => !e.resolved).length;
  const trackPresets = TEST_PRESETS.filter((p) => p.track === profile.targetExam).slice(0, 3);
  const fallbackPresets = trackPresets.length > 0 ? trackPresets : TEST_PRESETS.slice(0, 3);

  const roleLabels: Record<typeof profile.role, string> = {
    ogrenci: 'Öğrenci Paneli',
    veli: 'Veli Takip Özeti',
    koc: 'Koç Gözetim Görünümü',
  };

  const todayBlocks = studyBlocks.filter((block) => block.day === todayLabel).slice(0, 5);

  return (
    <div className="space-y-6 nr-animate-in">
      {/* Hero Banner with clean editorial imagery & contrast scrim */}
      <section className="relative overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-900">
        <img
          src={heroBanner}
          alt="NetRota çalışma masası"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-slate-900/78 to-slate-900/45" />
        <div className="relative z-10 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <div className="text-xs text-blue-200 font-medium tracking-wide">
              {roleLabels[profile.role]} · {trackInfo.label} · {profile.targetSchool}
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-white tracking-tight">
              Hoş geldin, {profile.fullName.split(' ')[0]}
            </h1>
            <p className="text-sm text-slate-200/90 leading-relaxed max-w-xl">
              Bugünkü hedefinize ulaşmak için {Math.max(0, profile.dailyQuestionGoal - todaySolved)} soru kaldı.{' '}
              {openErrors > 0
                ? `Hata defterinde tekrar bekleyen ${openErrors} soru bulunuyor.`
                : 'Hata defterindeki tüm sorular çözümlenmiş durumda.'}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => onNavigate('testler')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ClipboardCheck className="w-4 h-4" />
                Damgalı Test Başlat
              </button>
              <button
                onClick={() => onNavigate('konular')}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-white/12 hover:bg-white/20 text-white text-sm font-medium border border-white/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                Konu Atlası
              </button>
            </div>
          </div>

          {/* Right side countdown & stamp preview */}
          <div className="flex sm:flex-row lg:flex-col items-start sm:items-center lg:items-end gap-4 shrink-0">
            <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-lg px-5 py-3.5 text-left lg:text-right">
              <div className="text-xs text-slate-200">Sınava kalan süre</div>
              <div className="font-mono text-3xl font-semibold text-white tabular-nums leading-tight mt-0.5">
                {daysLeft} <span className="text-sm font-sans font-normal text-slate-300">gün</span>
              </div>
              <div className="text-[11px] font-mono text-blue-200 tabular-nums mt-0.5">
                {new Date(profile.examDate).toLocaleDateString('tr-TR')}
              </div>
            </div>
            <div className="hidden sm:block opacity-95">
              <NetRotaCornerSeal code={profile.targetExam} compact />
            </div>
          </div>
        </div>
      </section>

      {/* 4-column flat KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Son deneme neti</span>
            <TrendingUp className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {latestMock ? latestMock.totalNet : '0'}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">/ {trackInfo.maxNetExample}</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            {mockDelta >= 0 ? `+${mockDelta}` : mockDelta} net · Hedef: {profile.targetNet}
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Günlük soru hedefi</span>
            <Target className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {todaySolved}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">/ {profile.dailyQuestionGoal} soru</span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
              style={{ width: `${dailyPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Konu ilerlemesi</span>
            <BookOpen className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              %{topicPct}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {completedTopicsCount}/{trackTopics.length} konu
            </span>
          </div>
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all duration-300"
              style={{ width: `${topicPct}%` }}
            />
          </div>
        </div>

        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Çalışma serisi</span>
            <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {profile.streakDays}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">gün kesintisiz</span>
          </div>
          <div className="mt-2 text-xs text-slate-600 dark:text-slate-400 tabular-nums">
            Bu hafta: {weeklyTotal} soru · {Math.round(profile.totalStudyMinutes / 60)} sa toplam
          </div>
        </div>
      </section>

      {/* Two-column Analytics Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Deneme Net Gelişimi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {trackInfo.label} deneme sınavlarının tarihsel net seyri
              </p>
            </div>
            <button
              onClick={() => onNavigate('denemeler')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 inline-flex items-center gap-1 cursor-pointer"
            >
              Tüm denemeler <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex-1 flex items-center">
            <NetTrendLineChart
              data={mockExams.map((m) => ({
                label: new Date(m.date).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
                value: m.totalNet,
              }))}
              targetValue={profile.targetNet}
            />
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Haftalık Soru Hacmi
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Toplam {weeklyTotal} soru · Hedef {profile.dailyQuestionGoal}/gün
              </p>
            </div>
          </div>
          <div className="flex-1 flex items-end">
            <WeeklyBarChart
              data={profile.weeklySolvedHistory.map((d) => ({
                label: d.day,
                value: d.solved,
                sublabel: `${d.minutes} dk`,
              }))}
              goal={profile.dailyQuestionGoal}
            />
          </div>
        </div>
      </section>

      {/* Quick Tests & Study Plan Row */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Önerilen Damgalı Testler
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Büyük N NetRota damgalı, anında net hesaplamalı hazır setler
              </p>
            </div>
            <button
              onClick={() => onNavigate('testler')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Test Merkezi
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {fallbackPresets.map((preset) => (
              <div
                key={preset.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                    {preset.title}
                  </div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                    {preset.code} · {preset.questionCount} soru · {preset.durationMinutes} dk · {preset.difficulty}
                  </div>
                </div>
                <button
                  onClick={() => onStartPreset(preset)}
                  className="px-3.5 py-2 text-xs font-medium rounded-lg border border-blue-700/25 dark:border-blue-400/30 text-blue-700 dark:text-blue-300 hover:bg-blue-700 hover:text-white dark:hover:bg-blue-600 dark:hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Çözmeye Başla
                </button>
              </div>
            ))}
          </div>

          {completedTests.length > 0 && (
            <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2.5">
                Son tamamlanan testler
              </div>
              <div className="space-y-2">
                {completedTests.slice(-2).reverse().map((ct) => (
                  <div
                    key={ct.id}
                    className="flex items-center justify-between gap-4 text-xs text-slate-700 dark:text-slate-300"
                  >
                    <span className="truncate font-medium">{ct.presetTitle}</span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400 shrink-0">
                      {ct.correct}D · {ct.wrong}Y · {ct.net} net
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Güncel Çalışma Planı
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tamamladığınız blokları işaretleyerek ilerleyin
              </p>
            </div>
            <button
              onClick={() => onNavigate('program')}
              className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Programı aç
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {todayBlocks.map((block) => {
              const subj = SUBJECT_MAP[block.subject];
              return (
                <button
                  key={block.id}
                  onClick={() => onToggleStudyBlock(block.id)}
                  className="w-full py-3 first:pt-1 last:pb-1 flex items-start gap-3 text-left group cursor-pointer"
                >
                  {block.completed ? (
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 mt-0.5 text-slate-300 dark:text-slate-600 group-hover:text-blue-600 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div
                      className={`text-sm font-medium truncate ${
                        block.completed
                          ? 'line-through text-slate-400 dark:text-slate-500'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {block.title}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                      {block.day} {block.timeSlot} · {subj.label} · {block.durationMinutes} dk
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
