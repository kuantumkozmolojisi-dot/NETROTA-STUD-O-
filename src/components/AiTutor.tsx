import React, { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  Camera,
  CheckCircle2,
  ClipboardList,
  Loader2,
  Plus,
  Sparkles,
  Target,
  WandSparkles,
} from 'lucide-react';
import type { AppState, DayOfWeek, Question, StudyBlock, SubjectId } from '../types';
import { SUBJECT_MAP, SUBJECTS } from '../data/topics';
import { isQuestionPublishable } from '../data/question-integrity';
import { invokeNetRotaAI, fileToBase64, type AiMode, type AiTutorResponse } from '../lib/aiTutor';
import { validateGeneratedQuestionDrafts } from '../lib/aiValidation';

interface AiTutorProps {
  state: AppState;
  allQuestions: Question[];
  isAuthenticated: boolean;
  onOpenAccount: () => void;
  onAddCustomQuestion: (question: Question) => void;
  onAddStudyBlock: (block: StudyBlock) => void;
}

type ToolTab = 'explain' | 'photo' | 'plan' | 'lesson' | 'generate';
const TABS: { id: ToolTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'explain', label: 'Soru çöz', icon: BookOpen },
  { id: 'photo', label: 'Fotoğraftan çöz', icon: Camera },
  { id: 'plan', label: 'Kişisel plan', icon: Target },
  { id: 'lesson', label: 'Konu anlat', icon: WandSparkles },
  { id: 'generate', label: 'Soru üret', icon: Sparkles },
];
const DAYS: DayOfWeek[] = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

export const AiTutor: React.FC<AiTutorProps> = ({
  state,
  allQuestions,
  isAuthenticated,
  onOpenAccount,
  onAddCustomQuestion,
  onAddStudyBlock,
}) => {
  const [tab, setTab] = useState<ToolTab>('explain');
  const [questionText, setQuestionText] = useState('');
  const [bankQuestionId, setBankQuestionId] = useState('');
  const [studentAnswer, setStudentAnswer] = useState('');
  const [topic, setTopic] = useState('');
  const [lessonLevel, setLessonLevel] = useState('YKS');
  const [track, setTrack] = useState(state.profile.targetExam);
  const [subject, setSubject] = useState<SubjectId>('matematik');
  const [difficulty, setDifficulty] = useState<'Kolay' | 'Orta' | 'Zor'>('Orta');
  const [count, setCount] = useState(3);
  const [userNote, setUserNote] = useState('');
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [result, setResult] = useState<AiTutorResponse | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [savedQuestionIds, setSavedQuestionIds] = useState<string[]>([]);
  const [planApplied, setPlanApplied] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const questionMap = useMemo(() => new Map(allQuestions.map((question) => [question.id, question])), [allQuestions]);
  const selectedBankQuestion = useMemo(() => allQuestions.find((question) => question.id === bankQuestionId && isQuestionPublishable(question)), [allQuestions, bankQuestionId]);

  const performance = useMemo(() => {
    const metrics = new Map<string, { track: string; subject: SubjectId; topic: string; correct: number; wrong: number; blank: number; ids: Set<string> }>();
    state.completedTests.forEach((test) => {
      if (test.track !== state.profile.targetExam) return;
      test.questionIds.forEach((id) => {
        const question = questionMap.get(id);
        if (!question) return;
        const key = question.topicId || question.topicLabel;
        const row = metrics.get(key) ?? { track: test.track, subject: question.subject, topic: question.topicLabel, correct: 0, wrong: 0, blank: 0, ids: new Set<string>() };
        const answer = test.answers[id];
        if (answer === undefined) row.blank += 1;
        else if (answer === question.correctIndex) row.correct += 1;
        else row.wrong += 1;
        row.ids.add(id);
        metrics.set(key, row);
      });
    });
    return [...metrics.values()].map((row) => ({
      track: row.track,
      subject: row.subject,
      topic: row.topic,
      correct: row.correct,
      wrong: row.wrong,
      blank: row.blank,
      total: row.correct + row.wrong + row.blank,
      accuracy: Math.round((row.correct / Math.max(1, row.correct + row.wrong + row.blank)) * 100),
    })).sort((a, b) => a.accuracy - b.accuracy || b.total - a.total);
  }, [state.completedTests, state.profile.targetExam, questionMap]);

  const weakTopics = useMemo(() => performance.slice(0, 8).map((row) => ({
    subject: row.subject,
    topic: row.topic,
    attempts: row.total,
    correct: row.correct,
    wrong: row.wrong,
    blank: row.blank,
    accuracy: row.accuracy,
  })), [performance]);

  const unresolvedMistakes = useMemo(() => state.errorBook
    .filter((entry) => !entry.resolved)
    .slice(0, 30)
    .map((entry) => {
      const question = questionMap.get(entry.questionId);
      return {
        questionId: entry.questionId,
        topic: question?.topicLabel ?? 'Konu eşleştirilemedi',
        subject: question?.subject ?? null,
        stem: question?.stem.slice(0, 500) ?? '',
        attempts: entry.attempts,
        testTitle: entry.testTitle,
        lastMistakeDate: entry.addedAt,
      };
    }), [state.errorBook, questionMap]);

  const execute = async (mode: AiMode, payload: Record<string, unknown>) => {
    setBusy(true);
    setError('');
    setResult(null);
    setSavedQuestionIds([]);
    setPlanApplied(false);
    try {
      const response = await invokeNetRotaAI(mode, payload);
      setResult(response);
      if (response.validation?.passed === false) {
        setError(response.validation.issues.join(' '));
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Beklenmeyen bir hata oluştu.');
    } finally {
      setBusy(false);
    }
  };

  const runExplain = () => {
    const knownQuestion = selectedBankQuestion;
    const promptQuestion = knownQuestion
      ? [knownQuestion.passage, knownQuestion.stem, ...knownQuestion.options.map((option, index) => String.fromCharCode(65 + index) + ') ' + option)].filter(Boolean).join('\n')
      : questionText.trim();
    if (!promptQuestion) { setError('Önce çözülmesini istediğiniz soruyu yazın veya onaylı soru havuzundan seçin.'); return; }
    const canonicalAnswer = knownQuestion
      ? String.fromCharCode(65 + knownQuestion.correctIndex) + ') ' + knownQuestion.options[knownQuestion.correctIndex]
      : undefined;
    const canonicalExplanation = knownQuestion
      ? [knownQuestion.explanation, ...(knownQuestion.explanationSteps ?? [])].filter(Boolean).join('\n')
      : undefined;
    void execute('explain', {
      questionText: promptQuestion,
      track: knownQuestion?.track ?? track,
      subject: knownQuestion?.subject ?? subject,
      topic: knownQuestion?.topicLabel ?? topic,
      studentAnswer,
      canonicalAnswer,
      canonicalExplanation,
    });
  };

  const runPhoto = async () => {
    if (!selectedImage) { setError('Önce bir soru fotoğrafı seçin.'); return; }
    setBusy(true); setError(''); setResult(null);
    try {
      const imageBase64 = await fileToBase64(selectedImage);
      const response = await invokeNetRotaAI('image-solve', {
        imageBase64,
        mimeType: selectedImage.type,
        userNote: userNote.trim(),
        track,
        subject,
      });
      setResult(response);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Fotoğraf çözümlenemedi.');
    } finally {
      setBusy(false);
    }
  };

  const runPlan = () => void execute('plan', {
    targetExam: state.profile.targetExam,
    dailyQuestionGoal: state.profile.dailyQuestionGoal,
    examDate: state.profile.examDate,
    preferredSubject: subject,
    weakTopics,
    unresolvedMistakes,
    recentTests: state.completedTests.slice(-12).map((test) => ({
      date: test.date, track: test.track, subject: test.subject, correct: test.correct,
      wrong: test.wrong, blank: test.blank, net: test.net, accuracy: test.accuracy,
    })),
    existingStudyBlocks: state.studyBlocks.filter((block) => !block.completed).slice(0, 30),
  });

  const runLesson = () => {
    if (!topic.trim()) { setError('Konu başlığını yazın.'); return; }
    void execute('lesson', { topic: topic.trim(), level: lessonLevel, track, subject });
  };

  const runGenerate = () => {
    if (!topic.trim()) { setError('Soru üretilecek konuyu yazın.'); return; }
    void execute('generate', { topic: topic.trim(), track, subject, difficulty, count });
  };

  const saveGeneratedDrafts = () => {
    if (!result?.questions?.length) return;
    const audited = validateGeneratedQuestionDrafts(result.questions);
    if (audited.issues.length) {
      setError('Taslaklar yerel denetimden geçemedi: ' + audited.issues.join(' '));
      return;
    }
    const ids: string[] = [];
    audited.questions.forEach((draft, index) => {
      const id = 'ai-draft-' + Date.now() + '-' + index;
      const question: Question = {
        id,
        track,
        subject,
        topicLabel: draft.topicLabel || topic.trim(),
        difficulty: draft.difficulty,
        stem: draft.stem,
        passage: draft.passage,
        options: draft.options,
        correctIndex: draft.correctIndex,
        explanation: draft.explanation,
        explanationSteps: draft.explanationSteps,
        learningOutcomes: draft.learningOutcomes,
        assessmentSkills: draft.assessmentSkills ?? ['Yapay zekâ taslağı — eğitmen kontrolü gerekli'],
        topicTags: [topic.trim()],
        hints: ['Önce sorunun verdiği bilgileri ve ölçtüğü kazanımı belirleyin.'],
        source: {
          title: 'NetRota AI taslağı',
          publisher: 'Yapay zekâ üretimi — bağımsız kaynak değildir',
          note: 'Otomatik yapı ve tutarlılık taraması uygulandı. Bilimsel/akademik içerik, doğru cevap, çözüm ve özgünlük bir eğitmen tarafından bağımsız kontrol edilmelidir.',
        },
        verification: {
          status: 'needs-review',
          note: 'İkinci AI tutarlılık kontrolü ve otomatik biçim denetimi tek başına doğruluk kanıtı değildir. Eğitmen onayı bekliyor.',
        },
        reviewStatus: 'pending',
        isCustom: true,
        aiGenerated: true,
      };
      onAddCustomQuestion(question);
      ids.push(id);
    });
    setSavedQuestionIds(ids);
  };

  const applyPlan = () => {
    if (!result?.tasks?.length || planApplied) return;
    result.tasks.forEach((task, index) => {
      const day = DAYS.includes(task.day as DayOfWeek) ? task.day as DayOfWeek : DAYS[index % DAYS.length];
      const validSubject = SUBJECTS.some((item) => item.id === task.subject);
      const block: StudyBlock = {
        id: 'ai-plan-' + Date.now() + '-' + index,
        day,
        subject: validSubject ? task.subject as SubjectId : subject,
        title: task.title.slice(0, 120),
        durationMinutes: Math.max(10, Math.min(180, Math.round(task.durationMinutes))),
        targetQuestions: Math.max(1, Math.min(state.profile.dailyQuestionGoal, Math.round(task.targetQuestions))),
        completed: false,
        timeSlot: task.timeSlot.slice(0, 30) || '18:00',
      };
      onAddStudyBlock(block);
    });
    setPlanApplied(true);
  };

  const verification = result?.verification;
  const validationPassed = result?.validation?.passed !== false;
  const auditNeedsReview = result?.questionAudit?.some((item) => item.status !== 'consistent');

  return (
    <section className="space-y-6">
      <header className="rounded-2xl bg-slate-950 text-white p-5 sm:p-7 overflow-hidden relative">
        <div className="absolute -right-12 -top-14 w-56 h-56 rounded-full border border-white/10" />
        <div className="absolute right-8 -bottom-28 w-64 h-64 rounded-full border border-white/10" />
        <div className="relative flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center shrink-0"><Sparkles className="w-6 h-6 text-amber-300" /></div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-[0.18em] text-blue-200 font-semibold">NETROTA · AI ÖĞRENME ASİSTANI</p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-display font-bold">Sorunu anla. Eksiğini gör. Rotanı çiz.</h1>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl">Soru çözümü, fotoğraftan analiz, hatalarına göre çalışma planı ve konu anlatımı tek yerde.</p>
          </div>
        </div>
        <div className="relative mt-5 flex flex-wrap gap-2 text-[11px] text-slate-300">
          <span className="rounded-full border border-white/15 px-3 py-1">Görsel analiz</span>
          <span className="rounded-full border border-white/15 px-3 py-1">Kişisel öneriler</span>
          <span className="rounded-full border border-white/15 px-3 py-1">İkinci kontrol</span>
          <span className="rounded-full border border-white/15 px-3 py-1">Eğitmen onay kuyruğu</span>
        </div>
      </header>

      {!isAuthenticated ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div><p className="font-semibold text-sm text-amber-900 dark:text-amber-200">Yapay zekâ araçları hesap girişi gerektirir.</p><p className="text-xs text-amber-800 dark:text-amber-300 mt-1">İstekler öğrenci hesabı üzerinden güvenli sunucuya gönderilir.</p></div>
          <button onClick={onOpenAccount} className="shrink-0 rounded-lg bg-amber-700 hover:bg-amber-800 text-white px-4 py-2 text-sm font-semibold">Hesaba giriş yap <ArrowRight className="inline w-4 h-4 ml-1" /></button>
        </div>
      ) : (
        <nav className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2" aria-label="Yapay zekâ araçları">
          {TABS.map((item) => {
            const Icon = item.icon;
            return <button key={item.id} onClick={() => { setTab(item.id); setResult(null); setError(''); }} className={'flex items-center gap-2 rounded-xl border px-3 py-3 text-left text-xs sm:text-sm font-semibold transition-colors ' + (tab === item.id ? 'border-blue-700 bg-blue-700 text-white shadow-sm' : 'border-slate-200 bg-white dark:bg-[#111A2E] dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-blue-300')}>
              <Icon className="w-4 h-4 shrink-0" />{item.label}
            </button>;
          })}
        </nav>
      )}

      <div className="grid lg:grid-cols-[minmax(0,1fr)_300px] gap-5">
        <div className="min-w-0 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4 sm:p-6 space-y-4">
          {tab !== 'photo' && tab !== 'plan' && (
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Sınav türü
                <select value={track} onChange={(event) => setTrack(event.target.value as typeof track)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm">
                  <option value="YKS-TYT">YKS · TYT</option><option value="YKS-AYT">YKS · AYT</option><option value="LGS">LGS</option><option value="KPSS">KPSS</option>
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Ders
                <select value={subject} onChange={(event) => setSubject(event.target.value as SubjectId)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm">
                  {SUBJECTS.filter((item) => item.tracks.includes(track)).map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
                </select>
              </label>
            </div>
          )}

          {tab === 'explain' && <>
            <div><h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Sorunu adım adım çözelim</h2><p className="text-xs text-slate-500 mt-1">Soruyu ve varsa kendi denemeni yaz. Sistem çözüm mantığını ve muhtemel hata noktasını açıklar.</p></div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Onaylı soru havuzundan seç (isteğe bağlı)
              <select value={bankQuestionId} onChange={(event) => {
                const id = event.target.value;
                setBankQuestionId(id);
                const question = allQuestions.find((item) => item.id === id);
                if (question) {
                  setQuestionText([question.passage, question.stem, ...question.options.map((option, index) => String.fromCharCode(65 + index) + ') ' + option)].filter(Boolean).join('\n'));
                  setTrack(question.track);
                  setSubject(question.subject);
                  setTopic(question.topicLabel);
                }
              }} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm">
                <option value="">Serbest soru yazacağım</option>
                {allQuestions.filter((item) => isQuestionPublishable(item) && item.track === track).slice(0, 120).map((item) => <option key={item.id} value={item.id}>{item.topicLabel} · {item.stem.slice(0, 90)}</option>)}
              </select>
            </label>
            <textarea value={questionText} onChange={(event) => { setQuestionText(event.target.value); setBankQuestionId(''); }} rows={7} maxLength={7000} placeholder="Soruyu buraya yazın. Şıkları ve kendi cevabınızı da ekleyebilirsiniz." className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-sm leading-relaxed" />
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Senin cevabın (isteğe bağlı)
              <input value={studentAnswer} onChange={(event) => setStudentAnswer(event.target.value)} placeholder="Örn. C şıkkını seçtim, çünkü..." className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" />
            </label>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Konu (isteğe bağlı)<input value={topic} onChange={(event) => setTopic(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" placeholder="Örn. Paragrafta ana düşünce" /></label>
            <button disabled={!isAuthenticated || busy} onClick={runExplain} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm px-4 py-2.5">{busy ? <Loader2 className="inline w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="inline w-4 h-4 mr-2" />}Çözümü oluştur</button>
          </>}

          {tab === 'photo' && <>
            <div><h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Fotoğraftaki soruyu okut</h2><p className="text-xs text-slate-500 mt-1">Soruyu kadraja tam alın. Metin, şekil, tablo ve seçenekler birlikte değerlendirilir.</p></div>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={(event) => { setSelectedImage(event.target.files?.[0] ?? null); setResult(null); }} className="hidden" />
            <button onClick={() => fileRef.current?.click()} className="w-full min-h-36 rounded-xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 flex flex-col items-center justify-center gap-2 text-slate-600 dark:text-slate-300">
              <Camera className="w-8 h-8" /><span className="text-sm font-semibold">{selectedImage ? selectedImage.name : 'Fotoğraf çek veya görsel seç'}</span><span className="text-[11px]">JPG · PNG · WEBP · en fazla 5 MB</span>
            </button>
            {selectedImage && <div className="text-xs text-slate-500">Seçilen dosya: {(selectedImage.size / 1024).toFixed(0)} KB</div>}
            <textarea value={userNote} onChange={(event) => setUserNote(event.target.value)} rows={2} placeholder="İstersen takıldığın yeri yaz (isteğe bağlı)." className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 text-sm" />
            <button disabled={!isAuthenticated || busy || !selectedImage} onClick={runPhoto} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm px-4 py-2.5">{busy ? <Loader2 className="inline w-4 h-4 mr-2 animate-spin" /> : <Camera className="inline w-4 h-4 mr-2" />}Fotoğrafı çözümle</button>
          </>}

          {tab === 'plan' && <>
            <div><h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Hatalarından kişisel çalışma planı</h2><p className="text-xs text-slate-500 mt-1">Plan; deneme geçmişini, çözülen soruları, yanlış defterini ve günlük soru hedefini temel alır.</p></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><p className="text-[11px] text-slate-500">Açık yanlış kaydı</p><p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{unresolvedMistakes.length}</p></div>
              <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><p className="text-[11px] text-slate-500">Analiz edilen zayıf konu</p><p className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">{weakTopics.length}</p></div>
            </div>
            {weakTopics.length ? <div className="space-y-2">{weakTopics.slice(0,4).map((item) => <div key={item.topic + item.subject} className="flex items-center justify-between gap-2 text-xs"><span className="truncate text-slate-700 dark:text-slate-300">{SUBJECT_MAP[item.subject].label} · {item.topic}</span><span className={'shrink-0 font-semibold ' + (item.accuracy < 50 ? 'text-rose-600' : 'text-amber-600')}>%{item.accuracy}</span></div>)}</div> : <p className="text-xs text-slate-500">Henüz yeterli deneme kaydı yok. İlk plan genel hedeflere göre oluşturulur.</p>}
            <p className="text-xs text-slate-500">Günlük hedef: <strong>{state.profile.dailyQuestionGoal} soru</strong> · Sınav: <strong>{state.profile.targetExam}</strong></p>
            <button disabled={!isAuthenticated || busy} onClick={runPlan} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm px-4 py-2.5">{busy ? <Loader2 className="inline w-4 h-4 mr-2 animate-spin" /> : <Target className="inline w-4 h-4 mr-2" />}Bana özel plan oluştur</button>
          </>}

          {tab === 'lesson' && <>
            <div><h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Konu anlatımını sana göre kur</h2><p className="text-xs text-slate-500 mt-1">Özet, temel kavramlar, örnekler ve kendini sınayacağın kısa kontrol soruları oluşturur.</p></div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Konu başlığı<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Örn. Tanzimat edebiyatında roman" className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" /></label>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Anlatım seviyesi<select value={lessonLevel} onChange={(event) => setLessonLevel(event.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"><option>YKS</option><option>Temelden öğreniyorum</option><option>İleri seviye / yeni nesil</option></select></label>
            <button disabled={!isAuthenticated || busy} onClick={runLesson} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm px-4 py-2.5">{busy ? <Loader2 className="inline w-4 h-4 mr-2 animate-spin" /> : <BookOpen className="inline w-4 h-4 mr-2" />}Konu anlatımını hazırla</button>
          </>}

          {tab === 'generate' && <>
            <div><h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Özgün örnek soru taslağı üret</h2><p className="text-xs text-slate-500 mt-1">Üretilen içerik önce biçim ve cevap denetiminden geçer; doğrudan öğrenci testlerine yayımlanmaz.</p></div>
            <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Konu<input value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="Örn. Fonksiyonlarda bileşke" className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm" /></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Zorluk<select value={difficulty} onChange={(event) => setDifficulty(event.target.value as typeof difficulty)} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"><option>Kolay</option><option>Orta</option><option>Zor</option></select></label>
              <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">Soru sayısı<select value={count} onChange={(event) => setCount(Number(event.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-sm"><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option><option value={5}>5</option></select></label>
            </div>
            <button disabled={!isAuthenticated || busy} onClick={runGenerate} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white font-semibold text-sm px-4 py-2.5">{busy ? <Loader2 className="inline w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="inline w-4 h-4 mr-2" />}Soru taslaklarını üret</button>
          </>}
        </div>

        <aside className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4 h-fit space-y-3">
          <div className="flex items-center gap-2"><ClipboardList className="w-4 h-4 text-blue-700" /><h3 className="font-semibold text-sm text-slate-900 dark:text-white">Öğrenme verin</h3></div>
          <div className="grid grid-cols-2 gap-2">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><p className="text-[10px] text-slate-500">Tamamlanan test</p><p className="text-xl font-bold text-slate-900 dark:text-white">{state.completedTests.length}</p></div>
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><p className="text-[10px] text-slate-500">Açık hata</p><p className="text-xl font-bold text-slate-900 dark:text-white">{state.errorBook.filter((item) => !item.resolved).length}</p></div>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">Kişiselleştirme, uygulamada kayıtlı test ve yanlışlarına göre yapılır. Kayıt bulunmayan konularda sistem bunu açıkça belirtir.</p>
          <div className="rounded-lg border border-slate-200 dark:border-slate-700 p-3 text-xs text-slate-600 dark:text-slate-300">
            <p className="font-semibold text-slate-800 dark:text-white">Doğruluk notu</p>
            <p className="mt-1 leading-relaxed">İkinci AI kontrolü hata olasılığını azaltmaya yardımcı olur; bağımsız uzman veya resmî cevap anahtarı yerine geçmez.</p>
          </div>
        </aside>
      </div>

      {busy && <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/20 p-4 flex items-center gap-3 text-sm text-blue-900 dark:text-blue-200"><Loader2 className="w-5 h-5 animate-spin" />Yapay zekâ yanıtı hazırlanıyor ve kontrol ediliyor…</div>}
      {error && <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/20 p-4 flex gap-2 text-sm text-rose-800 dark:text-rose-200"><AlertCircle className="w-5 h-5 shrink-0" /><span>{error}</span></div>}

      {result && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111A2E] p-4 sm:p-6 space-y-4">
          {result.title && <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">{result.title}</h2>}
          {result.summary && <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{result.summary}</p>}
          {result.answer && <div><h3 className="font-semibold text-sm text-slate-900 dark:text-white">Çözüm</h3><p className="mt-2 text-sm leading-7 whitespace-pre-wrap text-slate-700 dark:text-slate-300">{result.answer}</p></div>}
          {result.recognizedText && <div className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><p className="text-xs font-semibold text-slate-700 dark:text-slate-200">Fotoğraftan okunan soru</p><p className="mt-1 text-sm whitespace-pre-wrap text-slate-600 dark:text-slate-300">{result.recognizedText}</p></div>}
          {result.concept && <p className="text-sm"><strong>Konu:</strong> {result.concept}</p>}
          {Array.isArray(result.steps) && result.steps.length > 0 && <div><h3 className="font-semibold text-sm text-slate-900 dark:text-white">Adım adım</h3><ol className="mt-2 list-decimal pl-5 space-y-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">{result.steps.map((step, index) => <li key={index}>{step}</li>)}</ol></div>}
          {result.commonTrap && <div className="rounded-lg border-l-4 border-amber-500 bg-amber-50 dark:bg-amber-950/20 p-3 text-sm"><strong>Yaygın hata:</strong> {result.commonTrap}</div>}
          {result.studyTip && <div className="text-sm text-slate-700 dark:text-slate-300"><strong>Çalışma ipucu:</strong> {result.studyTip}</div>}
          {Array.isArray(result.sections) && result.sections.map((section, index) => <article key={index} className="rounded-lg bg-slate-50 dark:bg-slate-900 p-4"><h3 className="font-semibold text-slate-900 dark:text-white">{section.heading}</h3><p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{section.content}</p>{section.bullets?.length ? <ul className="list-disc pl-5 mt-2 text-sm text-slate-700 dark:text-slate-300 space-y-1">{section.bullets.map((bullet, i) => <li key={i}>{bullet}</li>)}</ul> : null}</article>)}
          {Array.isArray(result.examples) && result.examples.map((example, index) => <div key={index} className="border border-slate-200 dark:border-slate-700 rounded-lg p-3"><p className="text-sm font-semibold text-slate-900 dark:text-white">Örnek {index + 1}: {example.prompt}</p><p className="mt-2 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">{example.solution}</p></div>)}
          {Array.isArray(result.selfCheck) && result.selfCheck.map((item, index) => <details key={index} className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><summary className="cursor-pointer text-sm font-semibold">{item.question}</summary><p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{item.answer}</p></details>)}
          {result.verification && <div className={'rounded-lg border p-3 text-xs ' + (result.verification.status === 'consistent' || result.verification.status === 'second_pass_reviewed' ? 'border-emerald-200 bg-emerald-50 dark:bg-emerald-950/20 dark:border-emerald-900 text-emerald-900 dark:text-emerald-200' : 'border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-900 text-amber-900 dark:text-amber-200')}>
            <p className="font-bold flex items-center gap-2"><CheckCircle2 className="w-4 h-4" />İkinci kontrol: {result.verification.status === 'consistent' ? 'Tutarlı görünüyor' : result.verification.status === 'second_pass_reviewed' ? 'İkinci AI incelemesi tamamlandı' : result.verification.status === 'needs_revision' ? 'Yeniden kontrol gerekli' : 'Kesinlik yok'}</p>
            {result.verification.note && <p className="mt-1">{result.verification.note}</p>}
            {result.verification.issues?.map((item, index) => <p key={index} className="mt-1">• {item}</p>)}
            <p className="mt-2 font-medium">Bu kontrol aynı yapay zekâ sağlayıcısının ikinci değerlendirmesidir; bağımsız doğrulama değildir.</p>
          </div>}
          {result.validation && <div className={'rounded-lg p-3 text-xs ' + (validationPassed ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/20 dark:text-emerald-200' : 'bg-rose-50 text-rose-900 dark:bg-rose-950/20 dark:text-rose-200')}><p className="font-semibold">Yapısal soru denetimi: {validationPassed ? 'Geçti' : 'Başarısız'}</p>{result.validation.issues.map((issue, index) => <p key={index}>{issue}</p>)}</div>}
          {result.questions?.map((question, index) => <article key={index} className="rounded-lg border border-slate-200 dark:border-slate-700 p-4 space-y-2"><div className="flex items-center justify-between gap-2"><span className="text-xs font-bold text-slate-500">TASLAK {index + 1} · {question.difficulty}</span><span className="text-[10px] text-amber-700 dark:text-amber-300">Yayımlanmadı</span></div><p className="text-sm font-semibold text-slate-900 dark:text-white">{question.stem}</p>{question.passage && <p className="text-sm text-slate-600 dark:text-slate-300">{question.passage}</p>}<ol className="space-y-1 text-sm text-slate-700 dark:text-slate-300">{question.options.map((option, i) => <li key={i}>{String.fromCharCode(65 + i)}) {option}</li>)}</ol><p className="text-xs font-semibold text-blue-700 dark:text-blue-300">Taslak cevap: {String.fromCharCode(65 + question.correctIndex)}</p><p className="text-sm text-slate-700 dark:text-slate-300">{question.explanation}</p>{result.questionAudit?.[index] && <p className="text-xs text-amber-700 dark:text-amber-300">AI denetimi: {result.questionAudit[index].status} {result.questionAudit[index].issues?.join(' · ')}</p>}</article>)}
          {result.questions?.length ? <div className="flex flex-wrap items-center gap-3"><button disabled={!validationPassed || savedQuestionIds.length > 0} onClick={saveGeneratedDrafts} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5"><Plus className="inline w-4 h-4 mr-1" />Eğitmen kuyruğuna taslak ekle</button>{savedQuestionIds.length > 0 && <span className="text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-1"><CheckCircle2 className="w-4 h-4" />{savedQuestionIds.length} taslak inceleme kuyruğuna eklendi.</span>}</div> : null}
          {result.tasks?.length ? <div className="space-y-3"><h3 className="font-semibold text-sm text-slate-900 dark:text-white">Önerilen haftalık plan</h3><div className="grid sm:grid-cols-2 gap-2">{result.tasks.map((task, index) => <div key={index} className="rounded-lg bg-slate-50 dark:bg-slate-900 p-3"><p className="text-[11px] font-bold text-blue-700 dark:text-blue-300">{task.day} · {task.timeSlot}</p><p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">{task.title}</p><p className="mt-1 text-xs text-slate-500">{task.subject} · {task.durationMinutes} dk · {task.targetQuestions} soru</p><p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{task.objective}</p></div>)}</div><button disabled={planApplied} onClick={applyPlan} className="rounded-lg bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-sm font-semibold px-4 py-2.5">{planApplied ? 'Plan programa aktarıldı' : 'Haftalık programa aktar'}</button></div> : null}
          {auditNeedsReview && <p className="text-xs text-amber-700 dark:text-amber-300">En az bir soru ikinci AI kontrolünde belirsiz/şüpheli bulundu. Bu sorular otomatik yayımlanmaz; eğitmen incelemesi zorunludur.</p>}
          <p className="text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800 pt-3">Yapay zekâ yanıtları hata içerebilir. Sınav sorularında resmî cevap anahtarı ve öğretmen değerlendirmesini esas alın.</p>
        </section>
      )}
    </section>
  );
};
