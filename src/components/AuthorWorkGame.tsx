import React, { useMemo, useState } from 'react';
import { CheckCircle2, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { AUTHOR_WORK_PAIRS } from '../data/authorWorkQuestions';

type Pair = { work: string; author: string };
function shuffled<T>(items: T[]): T[] { return [...items].sort(() => Math.random() - 0.5); }

export const AuthorWorkGame: React.FC = () => {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [mode, setMode] = useState<'work' | 'author'>('work');
  const deck = useMemo(() => shuffled(AUTHOR_WORK_PAIRS).slice(0, 20), []);
  const current = deck[round % deck.length];
  const options = useMemo(() => shuffled([
    current.author,
    ...shuffled(AUTHOR_WORK_PAIRS.filter((p: Pair) => p.author !== current.author).map((p: Pair) => p.author))
      .filter((v, i, a) => a.indexOf(v) === i).slice(0, 3),
  ]), [round, current]);
  const answer = mode === 'work' ? current.author : current.work;
  const prompt = mode === 'work' ? current.work : current.author;
  const choices = useMemo(() => mode === 'work' ? options : shuffled([
    current.work,
    ...shuffled(AUTHOR_WORK_PAIRS.filter((p: Pair) => p.work !== current.work).map((p: Pair) => p.work)).slice(0, 3),
  ]), [mode, current, options]);
  const choose = (value: string) => {
    if (showAnswer) return;
    setSelected(value); setShowAnswer(true);
    if (value === answer) { setScore((s) => s + 10); setStreak((s) => s + 1); }
    else setStreak(0);
  };
  const next = () => {
    setRound((r) => r + 1); setSelected(null); setShowAnswer(false);
    setMode((m) => m === 'work' ? 'author' : 'work');
  };
  const restart = () => { setRound(0); setScore(0); setStreak(0); setSelected(null); setShowAnswer(false); };
  const completed = round >= 20;
  return <div className="space-y-6 nr-animate-in">
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div><p className="text-xs font-semibold tracking-widest text-indigo-600 dark:text-indigo-300">EDEBİYAT · HAFIZA ARENASI</p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">Yazar–Eser Oyunu</h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Kartı oku, doğru eşleşmeyi bul, serini ve puanını yükselt.</p></div>
      <div className="flex gap-2"><span className="rounded-xl bg-indigo-50 dark:bg-indigo-950 px-3 py-2 text-sm font-semibold text-indigo-700 dark:text-indigo-200">★ {score} puan</span><span className="rounded-xl bg-amber-50 dark:bg-amber-950 px-3 py-2 text-sm font-semibold text-amber-700 dark:text-amber-200">🔥 {streak} seri</span></div>
    </header>
    <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"><div className="h-full rounded-full bg-indigo-600 transition-all" style={{width: completed ? '100%' : ((round + 1) / 20 * 100) + '%'}} /></div>
    {completed ? <section className="rounded-3xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-8 text-center space-y-4"><Trophy className="mx-auto h-12 w-12 text-amber-500"/><h2 className="text-2xl font-bold text-slate-900 dark:text-white">Tur tamamlandı!</h2><p className="text-slate-600 dark:text-slate-300">20 kartta {score} puan topladın.</p><button onClick={restart} className="rounded-xl bg-indigo-600 px-5 py-3 text-white font-semibold"><RotateCcw className="inline h-4 w-4 mr-2"/>Yeniden oyna</button></section> :
    <>
      <section className="mx-auto max-w-2xl rounded-3xl border border-indigo-100 dark:border-indigo-900 bg-gradient-to-br from-indigo-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 p-6 sm:p-10 text-center shadow-sm">
        <div className="text-xs font-bold tracking-widest text-indigo-500">{round + 1} / 20 · {mode === 'work' ? 'ESERDEN YAZARA' : 'YAZARDAN ESERE'}</div>
        <div className="mt-5 text-xs text-slate-500 dark:text-slate-400">{mode === 'work' ? 'Bu eserin yazarı kim?' : 'Bu yazarın eseri hangisi?'}</div>
        <div className="mt-3 min-h-24 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{prompt}</div>
        {showAnswer && <div className="mt-4 rounded-xl bg-white/80 dark:bg-slate-800 p-3 text-sm font-semibold text-indigo-700 dark:text-indigo-200">Doğru cevap: {answer}</div>}
      </section>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">{choices.map((choice, i) => <button key={choice} disabled={showAnswer} onClick={() => choose(choice)} className={'rounded-2xl border p-4 text-left font-semibold transition-all ' + (showAnswer && choice === answer ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200' : showAnswer && choice === selected ? 'border-rose-500 bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-indigo-400')}><span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">{String.fromCharCode(65+i)}</span>{choice}{showAnswer && choice === answer && <CheckCircle2 className="float-right h-5 w-5"/>}{showAnswer && choice === selected && choice !== answer && <XCircle className="float-right h-5 w-5"/>}</button>)}</div>
      {showAnswer && <div className="mx-auto max-w-2xl flex items-center justify-between gap-3"><p className="text-sm font-medium text-slate-600 dark:text-slate-300">{selected === answer ? 'Harika! +10 puan.' : 'Bu kez olmadı. Doğru eşleşmeyi aklında tut.'}</p><button onClick={next} className="rounded-xl bg-indigo-600 px-5 py-3 text-white font-semibold">Sonraki kart →</button></div>}
    </>}
    <div className="mx-auto max-w-2xl flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500"><span><Sparkles className="inline h-4 w-4 mr-1"/>20 soruluk karışık tur</span><button onClick={restart} className="underline">Turu sıfırla</button></div>
  </div>;
};
