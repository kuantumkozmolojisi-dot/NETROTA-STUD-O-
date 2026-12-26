import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Maximize2,
  Minus,
  Plus,
  X,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { AppState, CompletedTest, ExamTrack, Question, SubjectId, Topic, TopicStatus } from '../types';
import { EXAM_TRACK_INFO, SUBJECT_MAP, SUBJECTS, TOPICS } from '../data/topics';
import { calcNet } from '../data/seed';
import { localDateKey } from '../learning/engine';
import { TOPIC_LESSONS } from '../data/topic-lessons';

interface TopicAtlasProps {
  state: AppState;
  onUpdateStatus: (topicId: string, status: TopicStatus) => void;
  onUpdateNote: (topicId: string, note: string) => void;
  allQuestions: Question[];
  onCompleteMiniAssessment: (result: CompletedTest, wrongQuestions: { questionId: string; selectedIndex?: number }[]) => void;
  onStartTopicTest: (track: ExamTrack, subject: SubjectId, topicId: string, topicTitle: string) => void;
}

const STATUS_OPTIONS: { value: TopicStatus; label: string; textClass: string }[] = [
  { value: 'baslanmadi', label: 'Başlanmadı', textClass: 'text-slate-500 dark:text-slate-400' },
  { value: 'calisiliyor', label: 'Çalışılıyor', textClass: 'text-blue-700 dark:text-blue-400' },
  { value: 'tekrar', label: 'Tekrar gerekli', textClass: 'text-amber-700 dark:text-amber-400' },
  { value: 'tamamlandi', label: 'Tamamlandı', textClass: 'text-emerald-700 dark:text-emerald-400' },
];

export const TopicAtlas: React.FC<TopicAtlasProps> = ({
  state,
  onUpdateStatus,
  onUpdateNote,
  allQuestions,
  onCompleteMiniAssessment,
  onStartTopicTest,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>(state.profile.targetExam);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [readerTopicId, setReaderTopicId] = useState<string | null>(null);
  const [readerSize, setReaderSize] = useState(18);
  const [readerLineHeight, setReaderLineHeight] = useState(1.8);
  const [readerTheme, setReaderTheme] = useState<'paper' | 'sepia' | 'dark'>('paper');
  const [miniAnswers, setMiniAnswers] = useState<Record<string, number>>({});
  const [miniSubmitted, setMiniSubmitted] = useState(false);
  const [miniStartedAt, setMiniStartedAt] = useState(0);

  const readerTopic = useMemo(
    () => TOPICS.find((topic) => topic.id === readerTopicId) ?? null,
    [readerTopicId],
  );
  const miniQuestions = useMemo(
    () => readerTopic
      ? allQuestions.filter((question) => question.reviewStatus === 'approved' && question.track === readerTopic.track && question.subject === readerTopic.subject && (question.topicId === readerTopic.id || question.topicLabel.trim().toLocaleLowerCase('tr-TR') === readerTopic.title.trim().toLocaleLowerCase('tr-TR'))).slice(0, 3)
      : [],
    [readerTopic, allQuestions],
  );

  const relatedTopicQuestions = useMemo(
    () => readerTopic
      ? allQuestions.filter((question) => question.track === readerTopic.track && question.subject === readerTopic.subject && question.topicId === readerTopic.id)
      : [],
    [readerTopic, allQuestions],
  );
  const topicOutcomes = useMemo(
    () => [...new Set(relatedTopicQuestions.flatMap((question) => question.learningOutcomes ?? []))].slice(0, 10),
    [relatedTopicQuestions],
  );
  const topicStrategies = useMemo(
    () => [...new Set(relatedTopicQuestions.flatMap((question) => question.explanationSteps ?? []))].slice(0, 12),
    [relatedTopicQuestions],
  );

  useEffect(() => {
    if (!readerTopicId) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setReaderTopicId(null);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [readerTopicId]);

  const openReader = (topic: Topic) => {
    setReaderTopicId(topic.id);
    setMiniAnswers({});
    setMiniSubmitted(false);
    setMiniStartedAt(0);
    setReaderSize(18);
    setReaderLineHeight(1.8);
    setReaderTheme('paper');
  };

  const submitMiniAssessment = () => {
    if (!readerTopic || !miniQuestions.length || miniSubmitted) return;
    const correct = miniQuestions.filter((question) => miniAnswers[question.id] === question.correctIndex).length;
    const wrongQuestions = miniQuestions
      .filter((question) => miniAnswers[question.id] !== undefined && miniAnswers[question.id] !== question.correctIndex)
      .map((question) => ({ questionId: question.id, selectedIndex: miniAnswers[question.id] }));
    const wrong = wrongQuestions.length;
    const blank = miniQuestions.length - correct - wrong;
    const result: CompletedTest = {
      id: `mini-${Date.now()}`,
      presetTitle: `${readerTopic.title} · Mini Değerlendirme`,
      code: `MINI-${readerTopic.subject.toUpperCase()}-${Date.now().toString().slice(-5)}`,
      track: readerTopic.track,
      subject: readerTopic.subject,
      date: localDateKey(),
      durationSeconds: Math.max(1, Math.round((Date.now() - miniStartedAt) / 1000)),
      totalQuestions: miniQuestions.length,
      correct,
      wrong,
      blank,
      net: calcNet(correct, wrong, readerTopic.track),
      accuracy: Math.round((correct / miniQuestions.length) * 100),
      questionIds: miniQuestions.map((question) => question.id),
      answers: { ...miniAnswers },
    };
    onCompleteMiniAssessment(result, wrongQuestions);
    setMiniSubmitted(true);
  };

  const availableSubjects = useMemo(() => {
    const ids = new Set(TOPICS.filter((t) => t.track === selectedTrack).map((t) => t.subject));
    return SUBJECTS.filter((s) => ids.has(s.id));
  }, [selectedTrack]);

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');
    return TOPICS.filter((t) => {
      if (t.track !== selectedTrack) return false;
      if (selectedSubject !== 'all' && t.subject !== selectedSubject) return false;
      if (!q) return true;
      return (
        t.title.toLocaleLowerCase('tr-TR').includes(q) ||
        t.summary.toLocaleLowerCase('tr-TR').includes(q) ||
        SUBJECT_MAP[t.subject].label.toLocaleLowerCase('tr-TR').includes(q)
      );
    });
  }, [selectedTrack, selectedSubject, searchQuery]);

  const trackStats = useMemo(() => {
    const list = TOPICS.filter((t) => t.track === selectedTrack);
    const done = list.filter((t) => state.topicProgress[t.id] === 'tamamlandi').length;
    const active = list.filter((t) => state.topicProgress[t.id] === 'calisiliyor').length;
    const review = list.filter((t) => state.topicProgress[t.id] === 'tekrar').length;
    return { total: list.length, done, active, review };
  }, [selectedTrack, state.topicProgress]);

  const handleTrackChange = (track: ExamTrack) => {
    setSelectedTrack(track);
    setSelectedSubject('all');
    setExpandedId(null);
  };

  return (
    <div className="space-y-6 nr-animate-in">
      {/* Header & Track segmented switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Konu Atlası
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {EXAM_TRACK_INFO[selectedTrack].label} · {trackStats.done}/{trackStats.total} tamamlandı · {trackStats.active} çalışılıyor · {trackStats.review} tekrar
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80 overflow-x-auto max-w-full">
          {(['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS'] as ExamTrack[]).map((track) => (
            <button
              key={track}
              onClick={() => handleTrackChange(track)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedTrack === track
                  ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {track}
            </button>
          ))}
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Konu veya anahtar kavram ara..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setSelectedSubject('all')}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              selectedSubject === 'all'
                ? 'border-blue-700 bg-blue-700 text-white'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Tüm Dersler
          </button>
          {availableSubjects.map((s) => (
            <button
              key={s.id}
              onClick={() => setSelectedSubject(s.id)}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedSubject === s.id
                  ? 'border-blue-700 bg-blue-700 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {readerTopic && (
        <section className={`fixed inset-0 z-[120] overflow-y-auto ${readerTheme === 'dark' ? 'bg-[#0B1120] text-slate-100' : readerTheme === 'sepia' ? 'bg-[#F1E7D4] text-[#3B3023]' : 'bg-[#FCFBF7] text-slate-900'}`} aria-label={`${readerTopic.title} tam ekran okuma`}>
          <div className={`sticky top-0 z-10 border-b backdrop-blur-md ${readerTheme === 'dark' ? 'border-slate-700 bg-[#111827]/95' : readerTheme === 'sepia' ? 'border-[#D8C9AC] bg-[#F1E7D4]/95' : 'border-slate-200 bg-[#FCFBF7]/95'}`}>
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
              <div className="min-w-0">
                <div className="text-[10px] font-semibold uppercase tracking-[0.16em] opacity-60">NetRota · Okuma modu</div>
                <h2 className="truncate font-display text-base font-semibold sm:text-lg">{readerTopic.title}</h2>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className={`inline-flex items-center rounded-lg border p-1 ${readerTheme === 'dark' ? 'border-slate-700' : 'border-black/10'}`}>
                  <button onClick={() => setReaderSize((size) => Math.max(15, size - 1))} className="rounded p-1.5" aria-label="Yazıyı küçült"><Minus className="h-4 w-4" /></button>
                  <span className="min-w-9 text-center font-mono text-[11px]">{readerSize}px</span>
                  <button onClick={() => setReaderSize((size) => Math.min(26, size + 1))} className="rounded p-1.5" aria-label="Yazıyı büyüt"><Plus className="h-4 w-4" /></button>
                </div>
                <label className="flex items-center gap-2 text-[11px]">
                  Satır
                  <select value={readerLineHeight} onChange={(event) => setReaderLineHeight(Number(event.target.value))} className={`rounded-lg border px-2 py-1.5 text-xs ${readerTheme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-black/10 bg-white/70'}`}>
                    <option value={1.5}>1.5</option><option value={1.7}>1.7</option><option value={1.8}>1.8</option><option value={2}>2.0</option><option value={2.2}>2.2</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-[11px]">
                  Tema
                  <select value={readerTheme} onChange={(event) => setReaderTheme(event.target.value as 'paper' | 'sepia' | 'dark')} className={`rounded-lg border px-2 py-1.5 text-xs ${readerTheme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-black/10 bg-white/70'}`}>
                    <option value="paper">Kâğıt</option><option value="sepia">Sepya</option><option value="dark">Koyu</option>
                  </select>
                </label>
                <button onClick={() => setReaderTopicId(null)} className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold ${readerTheme === 'dark' ? 'border-slate-700 hover:bg-slate-800' : 'border-black/10 hover:bg-black/5'}`}><X className="h-4 w-4" /> Kapat</button>
              </div>
            </div>
          </div>

          <article className="mx-auto max-w-3xl px-5 py-8 sm:px-8 sm:py-12" style={{ fontSize: `${readerSize}px`, lineHeight: readerLineHeight }}>
            <div className="mb-8 flex flex-wrap items-center gap-2 text-xs opacity-60">
              <span>{EXAM_TRACK_INFO[readerTopic.track].label}</span><span>·</span><span>{SUBJECT_MAP[readerTopic.subject].label}</span><span>·</span><span>{readerTopic.estimatedMinutes} dakikalık çalışma</span>
            </div>
            <section className="mb-9">
              <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] opacity-60">Konuya genel bakış</div>
              <h1 className="mb-4 font-display text-2xl font-bold sm:text-3xl">{readerTopic.title}</h1>
              <p className="font-serif">{readerTopic.summary}</p>
            </section>
            {(TOPIC_LESSONS[readerTopic.id] ?? []).map((section, index) => (
              <section key={section.heading} className="mb-9">
                <h2 className="mb-3 font-display text-lg font-bold">{section.heading}</h2>
                <p className="whitespace-pre-line font-serif">{section.body}</p>
              </section>
            ))}
            <section className="mb-9">
              <h3 className="mb-3 font-display text-lg font-bold">Temel bilgiler ve kazanım noktaları</h3>
              <ol className="list-decimal space-y-4 pl-6 font-serif">
                {readerTopic.keyPoints.map((point, index) => <li key={index} className="pl-2">{point}</li>)}
              </ol>
            </section>
            {topicOutcomes.length > 0 && (
              <section className="mb-9">
                <h3 className="mb-3 font-display text-lg font-bold">Ölçülen kazanımlar</h3>
                <ul className="list-disc space-y-2 pl-6 font-serif text-[0.92em]">
                  {topicOutcomes.map((outcome) => <li key={outcome} className="pl-1">{outcome}</li>)}
                </ul>
              </section>
            )}
            {topicStrategies.length > 0 && (
              <section className="mb-9">
                <h3 className="mb-3 font-display text-lg font-bold">Çözüm yaklaşımı</h3>
                <ol className="list-decimal space-y-3 pl-6 font-serif text-[0.92em]">
                  {topicStrategies.map((step) => <li key={step} className="pl-1">{step}</li>)}
                </ol>
              </section>
            )}
            {readerTopic.formula && (
              <section className={`mb-9 rounded-xl border p-5 ${readerTheme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-black/10 bg-black/[0.035]'}`}>
                <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] opacity-60">Formül / kısa başvuru</div>
                <p className="font-mono text-base">{readerTopic.formula}</p>
              </section>
            )}
            {state.topicNotes[readerTopic.id]?.trim() && (
              <section className={`mb-9 rounded-xl border p-5 ${readerTheme === 'dark' ? 'border-slate-700 bg-slate-900' : 'border-black/10 bg-black/[0.035]'}`}>
                <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] opacity-60">Kişisel çalışma notun</div>
                <p className="whitespace-pre-wrap font-serif">{state.topicNotes[readerTopic.id]}</p>
              </section>
            )}
            <section className={`mt-12 border-t pt-8 ${readerTheme === 'dark' ? 'border-slate-700' : 'border-black/10'}`}>
              <div className="mb-2 text-xs font-bold uppercase tracking-[0.14em] opacity-60">Mini değerlendirme</div>
              <h3 className="font-display text-xl font-bold">Okuduğunu ne kadar öğrendin?</h3>
              <p className="mb-5 mt-2 text-sm opacity-70">Konuya etiketlenmiş {miniQuestions.length} soru ile bilgini kontrol et. Sonuç öğrenme seviyene ve tekrar planına eklenir.</p>
              {miniQuestions.length === 0 ? (
                <div className={`rounded-xl border p-5 text-sm ${readerTheme === 'dark' ? 'border-slate-700' : 'border-black/10'}`}>
                  Bu konu için henüz doğrudan etiketlenmiş mini test sorusu bulunmuyor.
                  <button onClick={() => { setReaderTopicId(null); onStartTopicTest(readerTopic.track, readerTopic.subject, readerTopic.id, readerTopic.title); }} className="mt-3 block rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white">Konu testini aç</button>
                </div>
              ) : (
                <div className="space-y-5">
                  {!miniStartedAt && !miniSubmitted && <button onClick={() => setMiniStartedAt(Date.now())} className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white">Mini testi başlat</button>}
                  {miniStartedAt > 0 && miniQuestions.map((question, index) => (
                    <div key={question.id} className={`rounded-xl border p-4 ${readerTheme === 'dark' ? 'border-slate-700 bg-slate-900/60' : 'border-black/10 bg-white/50'}`}>
                      <div className="mb-3 text-xs font-bold opacity-60">Soru {index + 1} · {question.difficulty}</div>
                      {question.passage && <p className="mb-3 whitespace-pre-line text-sm opacity-80">{question.passage}</p>}
                      <p className="mb-4 font-semibold">{question.stem}</p>
                      <div className="space-y-2">
                        {question.options.map((option, optionIndex) => {
                          const selected = miniAnswers[question.id] === optionIndex;
                          const correct = question.correctIndex === optionIndex;
                          const optionClass = miniSubmitted
                            ? correct
                              ? (readerTheme === 'dark' ? 'border-emerald-500 bg-emerald-950/50 text-emerald-100' : 'border-emerald-500 bg-emerald-50 text-emerald-950')
                              : selected
                                ? (readerTheme === 'dark' ? 'border-rose-500 bg-rose-950/50 text-rose-100' : 'border-rose-500 bg-rose-50 text-rose-950')
                                : ''
                            : selected
                              ? (readerTheme === 'dark' ? 'border-blue-500 bg-blue-950/50' : 'border-blue-600 bg-blue-50/70')
                              : '';
                          return <button key={optionIndex} disabled={miniSubmitted} onClick={() => setMiniAnswers((answers) => ({ ...answers, [question.id]: optionIndex }))} className={`flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm transition-colors ${optionClass || (readerTheme === 'dark' ? 'border-slate-700 hover:bg-slate-800' : 'border-black/10 hover:bg-black/5')}`}><span className="font-mono font-bold">{String.fromCharCode(65 + optionIndex)}</span><span>{option}</span></button>;
                        })}
                      </div>
                      {miniSubmitted && <p className="mt-3 rounded-lg bg-black/5 p-3 text-sm">{question.explanation}</p>}
                    </div>
                  ))}
                  {miniStartedAt > 0 && !miniSubmitted && <button onClick={submitMiniAssessment} disabled={Object.keys(miniAnswers).length === 0} className="rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white disabled:opacity-40">Değerlendirmeyi tamamla</button>}
                  {miniSubmitted && <div className={`rounded-xl border p-5 ${readerTheme === 'dark' ? 'border-slate-700' : 'border-black/10'}`}><div className="text-lg font-bold">Sonuç: {miniQuestions.filter((question) => miniAnswers[question.id] === question.correctIndex).length} / {miniQuestions.length} doğru</div><p className="mt-1 text-sm opacity-70">Performansın konu öğrenme seviyene kaydedildi. Yanlışların tekrar kuyruğuna eklendi.</p></div>}
                </div>
              )}
            </section>
          </article>
        </section>
      )}

      {/* Topic List */}
      <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
        {filteredTopics.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            Arama kriterine uygun konu bulunamadı.
          </div>
        ) : (
          filteredTopics.map((topic: Topic) => {
            const subj = SUBJECT_MAP[topic.subject];
            const status = state.topicProgress[topic.id] ?? 'baslanmadi';
            const statusMeta = STATUS_OPTIONS.find((o) => o.value === status)!;
            const isOpen = expandedId === topic.id;
            const note = state.topicNotes[topic.id] ?? '';

            return (
              <div key={topic.id} className="transition-colors">
                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    onClick={() => setExpandedId(isOpen ? null : topic.id)}
                    className="flex items-start gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    <div className="mt-0.5 shrink-0">
                      {status === 'tamamlandi' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : status === 'tekrar' ? (
                        <RotateCcw className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                      ) : (
                        <span className="inline-flex w-5 h-5 items-center justify-center rounded-full border border-slate-300 dark:border-slate-600 text-[10px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                          {topic.order}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-1.5">
                        <span className="font-medium text-slate-700 dark:text-slate-300">{subj.label}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums inline-flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {topic.estimatedMinutes} dk
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className={statusMeta.textClass}>{statusMeta.label}</span>
                      </div>
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white mt-0.5">
                        {topic.title}
                      </h3>
                      <p className="text-sm text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                        {topic.summary}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0 pl-8 sm:pl-0">
                    <select
                      aria-label={`${topic.title} durumu`}
                      value={status}
                      onChange={(e) => onUpdateStatus(topic.id, e.target.value as TopicStatus)}
                      className="text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2.5 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/30 cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                    <button
                      onClick={() => setExpandedId(isOpen ? null : topic.id)}
                      className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                      aria-label={isOpen ? 'Kapat' : 'Detayı aç'}
                    >
                      {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="px-5 pb-5 sm:pl-14 space-y-4 nr-animate-in">
                    <div className="flex justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                      <button onClick={() => openReader(topic)} className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-800 transition-colors hover:bg-blue-100 dark:border-blue-900/60 dark:bg-blue-950/30 dark:text-blue-200 dark:hover:bg-blue-950/60">
                        <Maximize2 className="h-3.5 w-3.5" /> Tam ekran okuma modu
                      </button>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2 border-t border-slate-100 dark:border-slate-800">
                      <div className="lg:col-span-7 space-y-3">
                        <div className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Önemli Kazanım Notları
                        </div>
                        <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
                          {topic.keyPoints.map((pt, i) => (
                            <li key={i} className="flex items-start gap-2">
                              <span className="font-mono text-xs text-blue-700 dark:text-blue-400 mt-0.5 tabular-nums">
                                0{i + 1}.
                              </span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                        {topic.formula && (
                          <div className="mt-3 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3.5 py-2.5 font-mono text-xs text-slate-800 dark:text-slate-200">
                            {topic.formula}
                          </div>
                        )}
                      </div>

                      <div className="lg:col-span-5 space-y-3">
                        <label
                          htmlFor={`note-${topic.id}`}
                          className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                        >
                          Kişisel Çalışma Notum
                        </label>
                        <textarea
                          id={`note-${topic.id}`}
                          rows={3}
                          value={note}
                          onChange={(e) => onUpdateNote(topic.id, e.target.value)}
                          placeholder="Bu konuda dikkat edeceğiniz püf noktaları yazın..."
                          className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-600/30 resize-none"
                        />
                        <button
                          onClick={() => onStartTopicTest(topic.track, topic.subject, topic.id, topic.title)}
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white transition-colors cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          Bu Dersten Damgalı Test Çöz
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
