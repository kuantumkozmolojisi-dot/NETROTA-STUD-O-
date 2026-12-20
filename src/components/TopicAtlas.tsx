import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import type { AppState, ExamTrack, SubjectId, Topic, TopicStatus } from '../types';
import { EXAM_TRACK_INFO, SUBJECT_MAP, SUBJECTS, TOPICS } from '../data/topics';

interface TopicAtlasProps {
  state: AppState;
  onUpdateStatus: (topicId: string, status: TopicStatus) => void;
  onUpdateNote: (topicId: string, note: string) => void;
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
  onStartTopicTest,
}) => {
  const [selectedTrack, setSelectedTrack] = useState<ExamTrack>(state.profile.targetExam);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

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
