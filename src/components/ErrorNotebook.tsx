import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, RotateCcw, Trash2 } from 'lucide-react';
import type { AppState, Question } from '../types';
import { SUBJECT_MAP } from '../data/topics';
import { NetRotaWatermark } from './NetRotaWatermark';

interface ErrorNotebookProps {
  state: AppState;
  allQuestions: Question[];
  onUpdateEntry: (questionId: string, patch: { note?: string; resolved?: boolean }) => void;
  onRemoveEntry: (questionId: string) => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'];

export const ErrorNotebook: React.FC<ErrorNotebookProps> = ({
  state,
  allQuestions,
  onUpdateEntry,
  onRemoveEntry,
}) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'open' | 'resolved'>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [retryChoices, setRetryChoices] = useState<Record<string, number>>({});

  const questionMap = useMemo(
    () => Object.fromEntries(allQuestions.map((q) => [q.id, q])) as Record<string, Question>,
    [allQuestions],
  );

  const entries = useMemo(() => {
    return state.errorBook.filter((entry) => {
      if (!questionMap[entry.questionId]) return false;
      if (filterStatus === 'open') return !entry.resolved;
      if (filterStatus === 'resolved') return entry.resolved;
      return true;
    });
  }, [state.errorBook, questionMap, filterStatus]);

  const openCount = state.errorBook.filter((e) => !e.resolved).length;
  const resolvedCount = state.errorBook.filter((e) => e.resolved).length;

  return (
    <div className="space-y-6 nr-animate-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Hata Defteri
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {openCount} tekrar bekleyen · {resolvedCount} çözümlenen soru
          </p>
        </div>

        <div className="inline-flex items-center p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800/80">
          {([
            ['all', 'Tümü'],
            ['open', 'Bekleyen'],
            ['resolved', 'Çözümlenen'],
          ] as const).map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilterStatus(val)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 cursor-pointer ${
                filterStatus === val
                  ? 'bg-white dark:bg-[#111A2E] text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-12 text-center space-y-2">
          <div className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Bu görünümde hata kaydı yok
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Test Merkezi’nde yanlış veya boş bıraktığınız sorular otomatik olarak buraya eklenir.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {entries.map((entry) => {
            const q = questionMap[entry.questionId];
            if (!q) return null;
            const revealed = Boolean(revealedIds[entry.questionId]);
            const retryChoice = retryChoices[entry.questionId];
            const retryCorrect = retryChoice === q.correctIndex;

            return (
              <article
                key={entry.questionId}
                className="relative overflow-hidden bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-4"
              >
                <NetRotaWatermark
                  style="corner-badge"
                  opacity={0.07}
                  code="HATA-TEKRAR"
                />

                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 dark:border-slate-800 pb-3">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">
                        {SUBJECT_MAP[q.subject].label} · {q.topicLabel} · {entry.testTitle} ·{' '}
                        <span className="font-mono tabular-nums">
                          {new Date(entry.addedAt).toLocaleDateString('tr-TR')}
                        </span>
                      </div>
                      <div className="mt-1 text-xs font-medium">
                        {entry.resolved ? (
                          <span className="text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> Tekrar edildi ve çözümlendi
                          </span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400 inline-flex items-center gap-1">
                            <RotateCcw className="w-3.5 h-3.5" /> Tekrar bekliyor
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onUpdateEntry(entry.questionId, { resolved: !entry.resolved })}
                        className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                          entry.resolved
                            ? 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            : 'border-emerald-600/35 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300'
                        }`}
                      >
                        {entry.resolved ? 'Tekrar Aç' : 'Çözümlendi İşaretle'}
                      </button>
                      <button
                        onClick={() => onRemoveEntry(entry.questionId)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        aria-label="Hata kaydını sil"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {q.passage && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 rounded-lg p-3 leading-relaxed">
                      {q.passage}
                    </p>
                  )}

                  <p className="text-sm sm:text-base font-medium text-slate-900 dark:text-white leading-relaxed">
                    {q.stem}
                  </p>

                  {/* Interactive quick retry options */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {q.options.map((opt, idx) => {
                      const picked = retryChoice === idx;
                      let cls =
                        'border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/50 text-slate-700 dark:text-slate-200 hover:border-blue-500/60';
                      if (revealed && idx === q.correctIndex) {
                        cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                      } else if (picked && retryCorrect) {
                        cls = 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-100';
                      } else if (picked && !retryCorrect) {
                        cls = 'border-rose-600 bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-100';
                      }

                      return (
                        <button
                          key={idx}
                          onClick={() => setRetryChoices((prev) => ({ ...prev, [entry.questionId]: idx }))}
                          className={`text-left px-3 py-2 rounded-lg border text-xs sm:text-sm flex items-start gap-2 cursor-pointer transition-colors ${cls}`}
                        >
                          <span className="font-mono font-semibold shrink-0">{OPTION_LETTERS[idx]})</span>
                          <span>{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {retryChoice !== undefined && (
                    <div className="text-xs font-medium">
                      {retryCorrect ? (
                        <span className="text-emerald-700 dark:text-emerald-400">
                          Doğru yeniden çözüm! İsterseniz bu soruyu çözümlendi olarak işaretleyebilirsiniz.
                        </span>
                      ) : (
                        <span className="text-rose-700 dark:text-rose-400">
                          Henüz doğru değil. Çözüm açıklamasını inceleyerek tekrar deneyin.
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-start gap-4 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex-1 space-y-1.5">
                      <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                        Neden hata yaptım? (Kendi notum)
                      </label>
                      <input
                        type="text"
                        value={entry.note}
                        onChange={(e) => onUpdateEntry(entry.questionId, { note: e.target.value })}
                        placeholder="Örn. İşlem önceliğinde eksi işaretini kaçırdım..."
                        className="w-full text-xs sm:text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
                      />
                    </div>
                    <button
                      onClick={() =>
                        setRevealedIds((prev) => ({
                          ...prev,
                          [entry.questionId]: !prev[entry.questionId],
                        }))
                      }
                      className="sm:mt-6 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      {revealed ? 'Çözümü Gizle' : 'Çözümü Göster'}
                    </button>
                  </div>

                  {revealed && (
                    <div className="rounded-lg bg-blue-50/80 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/50 p-3 text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                      <strong className="font-semibold text-blue-800 dark:text-blue-300">
                        Doğru Cevap: {OPTION_LETTERS[q.correctIndex]}
                      </strong>{' '}
                      — {q.explanation}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
