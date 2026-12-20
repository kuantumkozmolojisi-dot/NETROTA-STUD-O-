import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import type { AppState, DayOfWeek, StudyBlock, SubjectId } from '../types';
import { SUBJECT_MAP, SUBJECTS } from '../data/topics';

interface StudyPlannerProps {
  state: AppState;
  onAddBlock: (block: StudyBlock) => void;
  onToggleBlock: (id: string) => void;
  onDeleteBlock: (id: string) => void;
  onLogFocusMinutes: (minutes: number) => void;
}

const DAYS: DayOfWeek[] = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

function playSoftChime() {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 660;
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio context restriction
  }
}

export const StudyPlanner: React.FC<StudyPlannerProps> = ({
  state,
  onAddBlock,
  onToggleBlock,
  onDeleteBlock,
  onLogFocusMinutes,
}) => {
  // Planner form
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>('Pzt');
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState<SubjectId>('matematik');
  const [duration, setDuration] = useState(60);
  const [targetQ, setTargetQ] = useState(30);
  const [timeSlot, setTimeSlot] = useState('14:00');

  // Pomodoro state
  const [focusMode, setFocusMode] = useState<'25' | '50' | '15'>('25');
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [sessionDoneMsg, setSessionDoneMsg] = useState('');

  useEffect(() => {
    if (!isRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setIsRunning(false);
          playSoftChime();
          const mins = Number(focusMode);
          onLogFocusMinutes(mins);
          setSessionDoneMsg(`${mins} dakikalık odak oturumu toplam sürenize eklendi.`);
          return mins * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isRunning, focusMode, onLogFocusMinutes]);

  const handleSelectMode = (m: '25' | '50' | '15') => {
    setFocusMode(m);
    setIsRunning(false);
    setSecondsLeft(Number(m) * 60);
    setSessionDoneMsg('');
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddBlock({
      id: `sb-${Date.now()}`,
      day: selectedDay,
      subject,
      title: title.trim(),
      durationMinutes: Number(duration) || 45,
      targetQuestions: Number(targetQ) || 20,
      completed: false,
      timeSlot,
    });
    setTitle('');
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const totalSec = Number(focusMode) * 60;
  const ringPct = ((totalSec - secondsLeft) / totalSec) * 100;

  const dayBlocks = state.studyBlocks.filter((b) => b.day === selectedDay);
  const completedCount = state.studyBlocks.filter((b) => b.completed).length;

  return (
    <div className="space-y-6 nr-animate-in">
      <div>
        <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
          Haftalık Program ve Odak Zamanlayıcı
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
          {completedCount} / {state.studyBlocks.length} planlı blok tamamlandı · Toplam çalışma: {Math.round(state.profile.totalStudyMinutes / 60)} saat
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Weekly Study Schedule */}
        <div className="lg:col-span-8 space-y-4">
          {/* Day selector */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DAYS.map((day) => {
              const count = state.studyBlocks.filter((b) => b.day === day).length;
              const active = selectedDay === day;
              return (
                <button
                  key={day}
                  onClick={() => setSelectedDay(day)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-white dark:bg-[#111A2E] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {day} <span className="font-mono opacity-75">({count})</span>
                </button>
              );
            })}
          </div>

          {/* Add block form */}
          <form
            onSubmit={handleAdd}
            className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
          >
            <div className="sm:col-span-5">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">
                {selectedDay} için yeni çalışma bloğu
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn. Paragraf ve Dil Bilgisi Tekrar"
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Ders</label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value as SubjectId)}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-2 text-slate-900 dark:text-white"
              >
                {SUBJECTS.map((s) => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Saat</label>
              <input
                type="time"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full text-sm font-mono rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-2 text-slate-900 dark:text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1 py-2.5 px-3 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Ekle
              </button>
            </div>
            <div className="sm:col-span-6 flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
              <label className="inline-flex items-center gap-1.5">
                Süre (dk):
                <input
                  type="number"
                  min={10}
                  max={240}
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-16 font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-slate-900 dark:text-white"
                />
              </label>
              <label className="inline-flex items-center gap-1.5">
                Soru hedefi:
                <input
                  type="number"
                  min={0}
                  max={300}
                  value={targetQ}
                  onChange={(e) => setTargetQ(Number(e.target.value))}
                  className="w-16 font-mono rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1 text-slate-900 dark:text-white"
                />
              </label>
            </div>
          </form>

          {/* Blocks list for selected day */}
          <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-100 dark:divide-slate-800">
            {dayBlocks.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                {selectedDay} günü için henüz çalışma bloğu eklenmemiş.
              </div>
            ) : (
              dayBlocks
                .slice()
                .sort((a, b) => a.timeSlot.localeCompare(b.timeSlot))
                .map((block) => (
                  <div key={block.id} className="p-4 flex items-center justify-between gap-3">
                    <button
                      onClick={() => onToggleBlock(block.id)}
                      className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
                    >
                      {block.completed ? (
                        <CheckCircle2 className="w-5 h-5 mt-0.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 mt-0.5 text-slate-300 dark:text-slate-600 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-semibold truncate ${
                            block.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-white'
                          }`}
                        >
                          {block.title}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                          {block.timeSlot} · {SUBJECT_MAP[block.subject].label} · {block.durationMinutes} dk · {block.targetQuestions} soru
                        </div>
                      </div>
                    </button>
                    <button
                      onClick={() => onDeleteBlock(block.id)}
                      className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                      aria-label="Bloğu sil"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))
            )}
          </div>
        </div>

        {/* Right: Pomodoro Focus Timer */}
        <aside className="lg:col-span-4 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Odak Zamanlayıcı
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tamamlanan süreler otomatik kaydedilir
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-800 w-full">
            {([
              ['25', '25 dk'],
              ['50', '50 dk'],
              ['15', '15 dk'],
            ] as const).map(([val, label]) => (
              <button
                key={val}
                onClick={() => handleSelectMode(val)}
                className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  focusMode === val
                    ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Timer circular ring */}
          <div className="flex flex-col items-center py-3">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  className="text-slate-100 dark:text-slate-800"
                  strokeWidth="8"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="52"
                  fill="none"
                  stroke="currentColor"
                  className="text-blue-700 dark:text-blue-500 transition-all duration-300"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={2 * Math.PI * 52}
                  strokeDashoffset={2 * Math.PI * 52 * (1 - ringPct / 100)}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-mono text-3xl font-semibold tabular-nums text-slate-900 dark:text-white">
                  {mm}:{ss}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  {isRunning ? 'Odaklanılıyor' : 'Hazır'}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-2">
            <button
              onClick={() => {
                setSessionDoneMsg('');
                setIsRunning((r) => !r);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isRunning ? 'Duraklat' : 'Başlat'}
            </button>
            <button
              onClick={() => {
                setIsRunning(false);
                setSecondsLeft(Number(focusMode) * 60);
              }}
              className="p-2.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Sıfırla"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          {sessionDoneMsg && (
            <p className="text-xs text-center text-emerald-700 dark:text-emerald-400 font-medium">
              {sessionDoneMsg}
            </p>
          )}
        </aside>
      </div>
    </div>
  );
};
