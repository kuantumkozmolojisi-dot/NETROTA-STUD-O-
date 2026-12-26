import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock3,
  Layers,
  RotateCcw,
  Sparkles,
  Target,
  Trophy,
  XCircle,
  Zap,
} from 'lucide-react';
import { AUTHOR_WORK_PAIRS, type AuthorWorkPair } from '../data/authorWorkQuestions';

type GameMode = 'memory' | 'quiz';
type MemoryCard = {
  id: string;
  pairId: string;
  side: 'work' | 'author';
  value: string;
};

const shuffle = <T,>(items: T[]): T[] => {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
};
const unique = (items: string[]) => [...new Set(items)];
const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

export const AuthorWorkGame: React.FC = () => {
  const [gameMode, setGameMode] = useState<GameMode>('memory');
  const [deckSeed, setDeckSeed] = useState(0);

  // Hafıza oyunu: sekiz yazar-eser çifti, kapalı ve karışık on altı kart.
  const memoryCards = useMemo<MemoryCard[]>(() => {
    // Aynı yazardan iki farklı eser seçilmesin; aksi hâlde kartlarda aynı yazar adı iki kez görünür.
    const selectedPairs: AuthorWorkPair[] = [];
    const usedAuthors = new Set<string>();
    for (const pair of shuffle(AUTHOR_WORK_PAIRS)) {
      if (usedAuthors.has(pair.author)) continue;
      usedAuthors.add(pair.author);
      selectedPairs.push(pair);
      if (selectedPairs.length === 8) break;
    }
    return shuffle(selectedPairs.flatMap((pair) => [
      { id: `author:${pair.work}`, pairId: pair.work, side: 'author' as const, value: pair.author },
      { id: `work:${pair.work}`, pairId: pair.work, side: 'work' as const, value: pair.work },
    ]));
  }, [deckSeed]);

  const [revealedCards, setRevealedCards] = useState<string[]>([]);
  const [matchedCards, setMatchedCards] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [memoryScore, setMemoryScore] = useState(0);
  const [memoryStreak, setMemoryStreak] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [memoryStarted, setMemoryStarted] = useState(false);
  const mismatchTimer = useRef<number | null>(null);

  // Hızlı tur: yirmi soru, eser→yazar ve yazar→eser yönleri sırayla gelir.
  const quizDeck = useMemo(() => shuffle(AUTHOR_WORK_PAIRS).slice(0, 20), [deckSeed]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizSelected, setQuizSelected] = useState<string | null>(null);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const quizPair = quizDeck[quizIndex];
  const quizDirection = quizIndex % 2 === 0 ? 'work' : 'author';

  const quizChoices = useMemo(() => {
    if (!quizPair) return [];
    if (quizDirection === 'work') {
      const samePeriodAuthors = AUTHOR_WORK_PAIRS
        .filter((pair) => pair.period === quizPair.period && pair.author !== quizPair.author)
        .map((pair) => pair.author);
      const allAuthors = AUTHOR_WORK_PAIRS.map((pair) => pair.author).filter((author) => author !== quizPair.author);
      return shuffle([quizPair.author, ...shuffle(unique([...samePeriodAuthors, ...allAuthors])).slice(0, 4)]);
    }
    const samePeriodWorks = AUTHOR_WORK_PAIRS
      .filter((pair) => pair.period === quizPair.period && pair.author !== quizPair.author)
      .map((pair) => pair.work);
    const allWorks = AUTHOR_WORK_PAIRS
      .filter((pair) => pair.author !== quizPair.author)
      .map((pair) => pair.work);
    return shuffle([quizPair.work, ...shuffle(unique([...samePeriodWorks, ...allWorks])).slice(0, 4)]);
  }, [quizPair, quizDirection]);

  const matchedPairCount = matchedCards.length / 2;
  const memoryComplete = matchedCards.length === memoryCards.length;
  const quizComplete = quizIndex >= quizDeck.length;

  useEffect(() => {
    if (gameMode !== 'memory' || !memoryStarted || memoryComplete) return;
    const interval = window.setInterval(() => setElapsedSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(interval);
  }, [gameMode, memoryStarted, memoryComplete]);

  useEffect(() => () => {
    if (mismatchTimer.current !== null) window.clearTimeout(mismatchTimer.current);
  }, []);

  const restart = (nextMode: GameMode = gameMode) => {
    if (mismatchTimer.current !== null) window.clearTimeout(mismatchTimer.current);
    mismatchTimer.current = null;
    setGameMode(nextMode);
    setDeckSeed((value) => value + 1);
    setRevealedCards([]);
    setMatchedCards([]);
    setLocked(false);
    setAttempts(0);
    setMemoryScore(0);
    setMemoryStreak(0);
    setElapsedSeconds(0);
    setMemoryStarted(false);
    setQuizIndex(0);
    setQuizScore(0);
    setQuizStreak(0);
    setQuizSelected(null);
    setQuizAnswered(false);
  };

  const flipCard = (card: MemoryCard) => {
    if (locked || matchedCards.includes(card.id) || revealedCards.includes(card.id)) return;
    setMemoryStarted(true);
    const nextRevealed = [...revealedCards, card.id];
    setRevealedCards(nextRevealed);
    if (nextRevealed.length !== 2) return;

    setAttempts((value) => value + 1);
    const first = memoryCards.find((item) => item.id === nextRevealed[0]);
    if (first && first.pairId === card.pairId && first.side !== card.side) {
      setMatchedCards((value) => [...value, first.id, card.id]);
      setRevealedCards([]);
      setMemoryScore((value) => value + 25);
      setMemoryStreak((value) => value + 1);
      return;
    }

    setMemoryStreak(0);
    setLocked(true);
    mismatchTimer.current = window.setTimeout(() => {
      setRevealedCards([]);
      setLocked(false);
      mismatchTimer.current = null;
    }, 850);
  };

  const answerQuiz = (choice: string) => {
    if (quizAnswered || !quizPair) return;
    const answer = quizDirection === 'work' ? quizPair.author : quizPair.work;
    setQuizSelected(choice);
    setQuizAnswered(true);
    if (choice === answer) {
      setQuizScore((value) => value + 10);
      setQuizStreak((value) => value + 1);
    } else {
      setQuizStreak(0);
    }
  };

  const nextQuizCard = () => {
    setQuizIndex((value) => value + 1);
    setQuizSelected(null);
    setQuizAnswered(false);
  };

  const activeAnswer = quizPair
    ? (quizDirection === 'work' ? quizPair.author : quizPair.work)
    : '';

  return (
    <div className="space-y-6 nr-animate-in">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-indigo-600 dark:text-indigo-300">EDEBİYAT · HAFIZA ARENASI</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">Yazar–Eser Oyunu</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Eserleri ve yazarları eşleştir; hafızanı güçlendir, puanını yükselt.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-xl bg-indigo-50 dark:bg-indigo-950 px-3 py-2 text-sm font-semibold text-indigo-700 dark:text-indigo-200">
            <Award className="mr-1 inline h-4 w-4" /> {gameMode === 'memory' ? memoryScore : quizScore} puan
          </span>
          <span className="rounded-xl bg-amber-50 dark:bg-amber-950 px-3 py-2 text-sm font-semibold text-amber-700 dark:text-amber-200">
            <Zap className="mr-1 inline h-4 w-4" /> {gameMode === 'memory' ? memoryStreak : quizStreak} seri
          </span>
        </div>
      </header>

      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2">
        <button
          onClick={() => restart('memory')}
          aria-pressed={gameMode === 'memory'}
          className={`flex-1 min-w-[145px] rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${gameMode === 'memory' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          <Layers className="mr-2 inline h-4 w-4" /> Hafıza Eşleştirme
        </button>
        <button
          onClick={() => restart('quiz')}
          aria-pressed={gameMode === 'quiz'}
          className={`flex-1 min-w-[145px] rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${gameMode === 'quiz' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
        >
          <Target className="mr-2 inline h-4 w-4" /> Hızlı Soru Turu
        </button>
      </div>

      {gameMode === 'memory' ? (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Eşleşen çift</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">{matchedPairCount}/8</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Deneme</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white">{attempts}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Süre</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-slate-900 dark:text-white"><Clock3 className="mr-1 inline h-4 w-4" />{formatTime(elapsedSeconds)}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3">
              <p className="text-xs text-slate-500 dark:text-slate-400">Puan</p>
              <p className="mt-1 text-xl font-bold tabular-nums text-indigo-700 dark:text-indigo-300">{memoryScore}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900 dark:text-white">Kartları eşleştir</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">İki kart aç. Biri yazar, diğeri ona ait eser olmalı.</p>
            </div>
            <button onClick={() => restart('memory')} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800">
              <RotateCcw className="h-4 w-4" /> Karıştır
            </button>
          </div>

          {memoryComplete ? (
            <section className="rounded-3xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-7 text-center space-y-3">
              <Trophy className="mx-auto h-12 w-12 text-amber-500" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Bütün eşleşmeler tamamlandı!</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">8 çifti {attempts} denemede ve {formatTime(elapsedSeconds)} sürede buldun.</p>
              <p className="font-bold text-indigo-700 dark:text-indigo-300">{memoryScore} puan</p>
              <button onClick={() => restart('memory')} className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white">Yeni tur başlat</button>
            </section>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {memoryCards.map((card, index) => {
                const isOpen = revealedCards.includes(card.id) || matchedCards.includes(card.id);
                const isMatched = matchedCards.includes(card.id);
                return (
                  <button
                    key={card.id}
                    onClick={() => flipCard(card)}
                    disabled={locked || isMatched || revealedCards.includes(card.id)}
                    aria-label={isOpen ? `${card.side === 'author' ? 'Yazar' : 'Eser'}: ${card.value}` : `Kapalı kart ${index + 1}`}
                    className={`relative flex min-h-[116px] sm:min-h-[138px] flex-col items-center justify-center gap-2 rounded-2xl border p-3 text-center transition-all duration-200 active:scale-[0.98] ${isMatched ? 'border-emerald-400 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/40' : isOpen ? 'border-indigo-400 bg-indigo-50 dark:border-indigo-700 dark:bg-indigo-950/40 shadow-sm' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/30'}`}
                  >
                    {isOpen ? (
                      <>
                        <span className={`rounded-full px-2 py-1 text-[10px] font-bold tracking-widest ${card.side === 'author' ? 'bg-violet-100 text-violet-700 dark:bg-violet-950 dark:text-violet-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'}`}>{card.side === 'author' ? 'YAZAR' : 'ESER'}</span>
                        <span className="text-sm sm:text-base font-semibold leading-snug text-slate-900 dark:text-white break-words">{card.value}</span>
                        {isMatched && <CheckCircle2 className="absolute right-2 top-2 h-4 w-4 text-emerald-600 dark:text-emerald-400" />}
                      </>
                    ) : (
                      <>
                        <span className="text-3xl font-light text-indigo-400">?</span>
                        <span className="text-[10px] font-bold tracking-[0.2em] text-slate-400">NETROTA KARTI</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          )}
          <p className="text-center text-xs text-slate-500 dark:text-slate-400"><Sparkles className="mr-1 inline h-4 w-4" />Her doğru eşleşme +25 puan. Yanlış eşleşmede kartlar kısa süre sonra kapanır.</p>
        </>
      ) : (
        <>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className="h-full rounded-full bg-indigo-600 transition-all" style={{ width: quizComplete ? '100%' : `${((quizIndex + 1) / quizDeck.length) * 100}%` }} />
          </div>
          {quizComplete ? (
            <section className="rounded-3xl border border-indigo-200 dark:border-indigo-900 bg-white dark:bg-slate-900 p-8 text-center space-y-4">
              <Trophy className="mx-auto h-12 w-12 text-amber-500" />
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Tur tamamlandı!</h2>
              <p className="text-slate-600 dark:text-slate-300">20 soruda {quizScore} puan topladın.</p>
              <button onClick={() => restart('quiz')} className="rounded-xl bg-indigo-600 px-5 py-3 text-white font-semibold"><RotateCcw className="mr-2 inline h-4 w-4" />Yeniden oyna</button>
            </section>
          ) : quizPair ? (
            <>
              <section className="mx-auto max-w-2xl rounded-3xl border border-indigo-100 dark:border-indigo-900 bg-gradient-to-br from-indigo-50 via-white to-violet-50 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950 p-6 sm:p-10 text-center shadow-sm">
                <div className="text-xs font-bold tracking-widest text-indigo-500">{quizIndex + 1} / {quizDeck.length} · {quizDirection === 'work' ? 'ESERDEN YAZARA' : 'YAZARDAN ESERE'}</div>
                <div className="mt-5 text-xs text-slate-500 dark:text-slate-400">{quizDirection === 'work' ? 'Bu eserin yazarı kim?' : 'Bu yazarın eseri hangisi?'}</div>
                <div className="mt-3 min-h-24 flex items-center justify-center text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">{quizDirection === 'work' ? quizPair.work : quizPair.author}</div>
                {quizAnswered && <div className="mt-4 rounded-xl bg-white/80 dark:bg-slate-800 p-3 text-sm font-semibold text-indigo-700 dark:text-indigo-200">Doğru cevap: {activeAnswer}<p className="mt-2 font-normal text-slate-600 dark:text-slate-300">{quizPair.fact}</p></div>}
              </section>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                {quizChoices.map((choice, index) => (
                  <button
                    key={choice}
                    disabled={quizAnswered}
                    onClick={() => answerQuiz(choice)}
                    className={`rounded-2xl border p-4 text-left font-semibold transition-all ${quizAnswered && choice === activeAnswer ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200' : quizAnswered && choice === quizSelected ? 'border-rose-500 bg-rose-50 dark:bg-rose-950 text-rose-800 dark:text-rose-200' : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:border-indigo-400'}`}
                  >
                    <span className="mr-3 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-xs">{String.fromCharCode(65 + index)}</span>
                    {choice}
                    {quizAnswered && choice === activeAnswer && <CheckCircle2 className="float-right h-5 w-5" />}
                    {quizAnswered && choice === quizSelected && choice !== activeAnswer && <XCircle className="float-right h-5 w-5" />}
                  </button>
                ))}
              </div>
              {quizAnswered && <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
                <p className="text-sm font-medium text-slate-600 dark:text-slate-300">{quizSelected === activeAnswer ? 'Doğru cevap! +10 puan.' : 'Bu kez olmadı; açıklamayı incele.'}</p>
                <button onClick={nextQuizCard} className="rounded-xl bg-indigo-600 px-5 py-3 text-white font-semibold">Sonraki kart →</button>
              </div>}
            </>
          ) : null}
          <div className="flex items-center justify-between gap-3 text-xs text-slate-500">
            <span><Sparkles className="mr-1 inline h-4 w-4" />20 soruluk karışık tur · Eşit ağırlık edebiyat tekrarına uygun</span>
            <button onClick={() => restart('quiz')} className="underline">Turu sıfırla</button>
          </div>
        </>
      )}
    </div>
  );
};
