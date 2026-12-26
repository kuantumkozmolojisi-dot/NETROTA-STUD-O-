import React, { useMemo, useState } from 'react';
import { Download, Plus, Trash2, TrendingUp } from 'lucide-react';
import type { AppState, ExamTrack, MockExam, SubjectId } from '../types';
import { EXAM_TRACK_INFO, SUBJECT_MAP } from '../data/topics';
import { calcNet } from '../data/seed';
import { NetTrendLineChart } from './Charts';

interface MockAnalyticsProps {
  state: AppState;
  onAddMock: (exam: MockExam) => void;
  onDeleteMock: (id: string) => void;
}

const TRACK_SUBJECTS: Record<ExamTrack, SubjectId[]> = {
  'YKS-TYT': ['turkce', 'matematik', 'fizik', 'kimya', 'biyoloji', 'tarih', 'cografya'],
  'YKS-AYT': ['matematik', 'edebiyat', 'fizik', 'kimya', 'biyoloji', 'tarih', 'cografya'],
  LGS: ['turkce', 'matematik', 'tarih', 'ingilizce'],
  KPSS: ['turkce', 'matematik', 'tarih', 'cografya'],
};

const TRACK_QUESTION_COUNTS: Record<ExamTrack, Partial<Record<SubjectId, number>>> = {
  'YKS-TYT': { turkce: 40, matematik: 40, fizik: 7, kimya: 7, biyoloji: 6, tarih: 5, cografya: 5 },
  'YKS-AYT': { matematik: 40, edebiyat: 24, fizik: 14, kimya: 13, biyoloji: 13, tarih: 10, cografya: 6 },
  LGS: { turkce: 20, matematik: 20, tarih: 10, ingilizce: 10 },
  KPSS: { turkce: 60, matematik: 60, tarih: 25, cografya: 18 },
};

export const MockAnalytics: React.FC<MockAnalyticsProps> = ({
  state,
  onAddMock,
  onDeleteMock,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [publisher, setPublisher] = useState('NetRota Yayınları');
  const [track, setTrack] = useState<ExamTrack>(state.profile.targetExam);
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [scores, setScores] = useState<Record<string, { c: number; w: number }>>({});

  const activeSubjects = TRACK_SUBJECTS[track];

  const stats = useMemo(() => {
    if (state.mockExams.length === 0) {
      return { avgNet: 0, bestNet: 0, lastDelta: 0, count: 0 };
    }
    const nets = state.mockExams.map((m) => m.totalNet);
    const avgNet = Number((nets.reduce((a, b) => a + b, 0) / nets.length).toFixed(2));
    const bestNet = Math.max(...nets);
    const lastDelta =
      nets.length >= 2 ? Number((nets[nets.length - 1] - nets[nets.length - 2]).toFixed(2)) : 0;
    return { avgNet, bestNet, lastDelta, count: nets.length };
  }, [state.mockExams]);

  const subjectAverages = useMemo(() => {
    const map: Record<string, { sum: number; count: number }> = {};
    state.mockExams.forEach((exam) => {
      exam.subjects.forEach((s) => {
        if (!map[s.subject]) map[s.subject] = { sum: 0, count: 0 };
        map[s.subject].sum += s.net;
        map[s.subject].count += 1;
      });
    });
    return Object.entries(map).map(([subj, info]) => ({
      subject: subj as SubjectId,
      avg: Number((info.sum / info.count).toFixed(2)),
    }));
  }, [state.mockExams]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    let totalCorrect = 0;
    let totalWrong = 0;
    let totalBlank = 0;

    const subjRows = activeSubjects.map((subj) => {
      const c = Math.max(0, Number(scores[subj]?.c ?? 0));
      const w = Math.max(0, Number(scores[subj]?.w ?? 0));
      const maxQ = TRACK_QUESTION_COUNTS[track][subj] ?? SUBJECT_MAP[subj].defaultQuestionCount;
      const safeCorrect = Math.min(c, maxQ);
      const safeWrong = Math.min(w, Math.max(0, maxQ - safeCorrect));
      const b = Math.max(0, maxQ - safeCorrect - safeWrong);
      const net = calcNet(c, w, track);
      totalCorrect += safeCorrect;
      totalWrong += safeWrong;
      totalBlank += b;
      return { subject: subj, correct: safeCorrect, wrong: safeWrong, blank: b, net: calcNet(safeCorrect, safeWrong, track) };
    });

    const newExam: MockExam = {
      id: `me-${Date.now()}`,
      name: name.trim(),
      publisher: publisher.trim() || 'NetRota Yayınları',
      track,
      date,
      totalCorrect,
      totalWrong,
      totalBlank,
      totalNet: calcNet(totalCorrect, totalWrong, track),
      subjects: subjRows,
      note: note.trim(),
    };

    onAddMock(newExam);
    setName('');
    setNote('');
    setScores({});
    setShowForm(false);
  };

  const handleExportCSV = () => {
    const header = ['Deneme Adı', 'Yayın', 'Tür', 'Tarih', 'Doğru', 'Yanlış', 'Boş', 'Net', 'Not'];
    const rows = state.mockExams.map((m) => [
      m.name,
      m.publisher,
      m.track,
      m.date,
      m.totalCorrect,
      m.totalWrong,
      m.totalBlank,
      m.totalNet,
      (m.note ?? '').replace(/,/g, ';'),
    ]);
    const escapeCsv = (value: string | number) => `"${String(value).replace(/"/g, '""')}"`;
    const csv = [header, ...rows].map((r) => r.map(escapeCsv).join(',')).join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'netrota-deneme-analizi.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 nr-animate-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
            Deneme Analizi
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {EXAM_TRACK_INFO[state.profile.targetExam].description}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleExportCSV}
            disabled={state.mockExams.length === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111A2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> CSV İndir
          </button>
          <button
            onClick={() => setShowForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Yeni Deneme Ekle
          </button>
        </div>
      </div>

      {/* Add Mock Exam Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6 space-y-5 nr-animate-in"
        >
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Yeni Deneme Kaydı
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Deneme Adı</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Örn. NetRota TYT Deneme 5"
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Yayın</label>
              <input
                type="text"
                value={publisher}
                onChange={(e) => setPublisher(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Sınav Türü</label>
              <select
                value={track}
                onChange={(e) => {
                  setTrack(e.target.value as ExamTrack);
                  setScores({});
                }}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
              >
                <option value="YKS-TYT">YKS — TYT</option>
                <option value="YKS-AYT">YKS — AYT</option>
                <option value="LGS">LGS</option>
                <option value="KPSS">KPSS</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Tarih</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {activeSubjects.map((subj) => {
              const c = scores[subj]?.c ?? 0;
              const w = scores[subj]?.w ?? 0;
              const liveNet = calcNet(c, w, track);
              return (
                <div
                  key={subj}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 bg-slate-50/60 dark:bg-slate-900/40 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {SUBJECT_MAP[subj].label}
                    </span>
                    <span className="font-mono text-blue-700 dark:text-blue-400 tabular-nums">
                      {liveNet} net
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      min={0}
                      max={TRACK_QUESTION_COUNTS[track][subj] ?? SUBJECT_MAP[subj].defaultQuestionCount}
                      placeholder="Doğru"
                      value={scores[subj]?.c ?? ''}
                      onChange={(e) =>
                        setScores((prev) => ({
                          ...prev,
                          [subj]: { c: Number(e.target.value), w: prev[subj]?.w ?? 0 },
                        }))
                      }
                      className="w-full text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-slate-900 dark:text-white"
                    />
                    <input
                      type="number"
                      min={0}
                      max={40}
                      placeholder="Yanlış"
                      value={scores[subj]?.w ?? ''}
                      onChange={(e) =>
                        setScores((prev) => ({
                          ...prev,
                          [subj]: { c: prev[subj]?.c ?? 0, w: Number(e.target.value) },
                        }))
                      }
                      className="w-full text-xs font-mono rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div>
            <label className="block text-xs text-slate-500 dark:text-slate-400 mb-1">Deneme Notu</label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Süre yönetimi, zorlandığınız bölüm vb."
              className="w-full text-sm rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-3 py-2 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-lg bg-blue-700 hover:bg-blue-800 text-white cursor-pointer"
            >
              Denemeyi Kaydet
            </button>
          </div>
        </form>
      )}

      {/* Summary KPI strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">Ortalama net</div>
          <div className="font-mono text-2xl font-semibold text-slate-900 dark:text-white tabular-nums mt-1.5">
            {stats.avgNet}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stats.count} kayıtlı deneme</div>
        </div>
        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-slate-400">En yüksek net</div>
          <div className="font-mono text-2xl font-semibold text-emerald-700 dark:text-emerald-400 tabular-nums mt-1.5">
            {stats.bestNet}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Hedef: {state.profile.targetNet} net
          </div>
        </div>
        <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Son deneme değişimi</span>
            <TrendingUp className="w-4 h-4 text-blue-700 dark:text-blue-400" />
          </div>
          <div className="font-mono text-2xl font-semibold text-blue-700 dark:text-blue-400 tabular-nums mt-1.5">
            {stats.lastDelta >= 0 ? `+${stats.lastDelta}` : stats.lastDelta}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Önceki denemeye göre</div>
        </div>
      </div>

      {/* Trend & Subject Averages */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            Toplam Net Gelişim Grafiği
          </h2>
          <NetTrendLineChart
            data={state.mockExams.map((m) => ({
              label: new Date(m.date).toLocaleDateString('tr-TR', { day: '2-digit', month: 'short' }),
              value: m.totalNet,
            }))}
            targetValue={state.profile.targetNet}
            height={230}
          />
        </div>
        <div className="lg:col-span-4 bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl p-5 sm:p-6">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white mb-4">
            Ders Bazlı Ortalama Net
          </h2>
          <div className="space-y-3.5">
            {subjectAverages.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">Veri bulunmuyor.</p>
            ) : (
              subjectAverages.map((item) => {
                const meta = SUBJECT_MAP[item.subject];
                const pct = Math.min(100, Math.round((item.avg / Math.max(1, meta.defaultQuestionCount)) * 100));
                return (
                  <div key={item.subject} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{meta.label}</span>
                      <span className="font-mono tabular-nums text-slate-600 dark:text-slate-400">
                        {item.avg} net
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: meta.dotColor }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-[#111A2E] border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Kayıtlı Denemeler
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs text-slate-500 dark:text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="py-3 px-5 font-medium">Deneme</th>
                <th className="py-3 px-3 font-medium">Tür</th>
                <th className="py-3 px-3 font-medium">Tarih</th>
                <th className="py-3 px-3 font-medium text-right">D</th>
                <th className="py-3 px-3 font-medium text-right">Y</th>
                <th className="py-3 px-3 font-medium text-right">B</th>
                <th className="py-3 px-3 font-medium text-right">Net</th>
                <th className="py-3 px-5 font-medium text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
              {state.mockExams.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                    Henüz deneme eklenmedi.
                  </td>
                </tr>
              ) : (
                [...state.mockExams].reverse().map((exam) => (
                  <tr key={exam.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-5">
                      <div className="font-medium text-slate-900 dark:text-white whitespace-nowrap">{exam.name}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                        {exam.publisher}{exam.note ? ` · ${exam.note}` : ''}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap">
                      {exam.track}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                      {new Date(exam.date).toLocaleDateString('tr-TR')}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-right tabular-nums text-emerald-700 dark:text-emerald-400">
                      {exam.totalCorrect}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-right tabular-nums text-rose-700 dark:text-rose-400">
                      {exam.totalWrong}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs text-right tabular-nums text-slate-500 dark:text-slate-400">
                      {exam.totalBlank}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs font-semibold text-right tabular-nums text-blue-700 dark:text-blue-400">
                      {exam.totalNet}
                    </td>
                    <td className="py-3 px-5 text-right">
                      <button
                        onClick={() => onDeleteMock(exam.id)}
                        className="p-1.5 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        aria-label={`${exam.name} sil`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
