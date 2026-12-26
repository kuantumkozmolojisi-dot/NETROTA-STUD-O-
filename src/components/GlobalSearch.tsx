import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import type { Difficulty, ExamTrack, NavSection, Question, SubjectId } from '../types';
import { TEST_PRESETS } from '../data/questions';
import { SUBJECT_MAP, SUBJECTS, TOPICS } from '../data/topics';

type SearchKind = 'all' | 'modules' | 'topics' | 'questions' | 'tests';
type SearchTrack = 'all' | ExamTrack;
type SearchSubject = 'all' | SubjectId;
type SearchDifficulty = 'all' | Difficulty;

interface SearchResult {
  id: string;
  title: string;
  detail: string;
  kind: 'Modül' | 'Konu' | 'Soru' | 'Test';
  section: NavSection;
  track?: ExamTrack;
}

interface GlobalSearchProps {
  open: boolean;
  onClose: () => void;
  onNavigate: (section: NavSection) => void;
  allQuestions: Question[];
}

const NAV_ITEMS: { id: NavSection; label: string; detail: string }[] = [
  { id: 'panel', label: 'Öğrenci Paneli', detail: 'Genel görünüm, hedefler ve çalışma özeti' },
  { id: 'konular', label: 'Konu Atlası', detail: 'Dersler, konular ve kazanımlar' },
  { id: 'ogrenme', label: 'Öğrenme Merkezi', detail: 'Aralıklı tekrar ve bilgi kartları' },
  { id: 'testler', label: 'Test Merkezi', detail: 'Soru havuzu ve özel test oluşturma' },
  { id: 'denemeler', label: 'Deneme Analizi', detail: 'Deneme sonuçları ve net gelişimi' },
  { id: 'hatadefteri', label: 'Hata Defteri', detail: 'Yanlış ve boş bırakılan sorular' },
  { id: 'program', label: 'Haftalık Program', detail: 'Çalışma planı ve odak oturumları' },
  { id: 'kullanici', label: 'Kullanıcı Paneli', detail: 'Profil, hesap ve uygulama tercihleri' },
  { id: 'sosyal', label: 'Arena & Topluluk', detail: 'Arkadaşlar, düellolar, yarışma odaları ve çalışma grupları' },
];

const TRACKS: ExamTrack[] = ['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS'];

function normalize(value: string): string {
  return value
    .toLocaleLowerCase('tr-TR')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ı/g, 'i');
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({
  open,
  onClose,
  onNavigate,
  allQuestions,
}) => {
  const [query, setQuery] = useState('');
  const [kind, setKind] = useState<SearchKind>('all');
  const [track, setTrack] = useState<SearchTrack>('all');
  const [subject, setSubject] = useState<SearchSubject>('all');
  const [difficulty, setDifficulty] = useState<SearchDifficulty>('all');
  const dialogRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const previousActiveElement = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    searchInputRef.current?.focus();

    const keepFocusInsideDialog = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', keepFocusInsideDialog);
    return () => {
      document.removeEventListener('keydown', keepFocusInsideDialog);
      previousActiveElement?.focus();
    };
  }, [open]);

  const results = useMemo(() => {
    const termParts = normalize(query).trim().split(/\s+/).filter(Boolean);
    const matches = (value: string) => {
      const normalized = normalize(value);
      return termParts.every((part) => normalized.includes(part));
    };
    const trackMatches = (value?: ExamTrack) => track === 'all' || !value || value === track;
    const subjectMatches = (value?: SubjectId | 'karma') => subject === 'all' || !value || value === 'karma' || value === subject;
    const difficultyMatches = (value?: Difficulty | 'Karma') => difficulty === 'all' || !value || value === 'Karma' || value === difficulty;
    const found: SearchResult[] = [];

    if (kind === 'all' || kind === 'modules') {
      NAV_ITEMS.forEach((item) => {
        if (matches(item.label + ' ' + item.detail)) {
          found.push({ id: item.id, title: item.label, detail: item.detail, kind: 'Modül', section: item.id });
        }
      });
    }

    if (kind === 'all' || kind === 'topics') {
      TOPICS.forEach((topic) => {
        const detail = SUBJECT_MAP[topic.subject].label + ' · ' + topic.track;
        if (trackMatches(topic.track) && subjectMatches(topic.subject) && matches(topic.title + ' ' + topic.summary + ' ' + detail)) {
          found.push({ id: topic.id, title: topic.title, detail, kind: 'Konu', section: 'konular', track: topic.track });
        }
      });
    }

    if (kind === 'all' || kind === 'questions') {
      allQuestions.forEach((question) => {
        if (question.reviewStatus === 'rejected') return;
        const detail = SUBJECT_MAP[question.subject].label + ' · ' + question.topicLabel + ' · ' + question.track + ' · ' + question.difficulty;
        const searchable = question.stem + ' ' + (question.passage ?? '') + ' ' + question.explanation + ' ' + question.topicLabel + ' ' + detail;
        if (trackMatches(question.track) && subjectMatches(question.subject) && difficultyMatches(question.difficulty) && matches(searchable)) {
          found.push({ id: question.id, title: question.stem, detail, kind: 'Soru', section: 'testler', track: question.track });
        }
      });
    }

    if (kind === 'all' || kind === 'tests') {
      TEST_PRESETS.forEach((preset) => {
        const detail = preset.track + ' · ' + preset.questionCount + ' soru · ' + preset.difficulty;
        if (trackMatches(preset.track) && subjectMatches(preset.subject) && difficultyMatches(preset.difficulty) && matches(preset.title + ' ' + preset.subtitle + ' ' + preset.code + ' ' + detail)) {
          found.push({ id: preset.id, title: preset.title, detail, kind: 'Test', section: 'testler', track: preset.track });
        }
      });
    }

    return found.slice(0, 36);
  }, [allQuestions, difficulty, kind, query, subject, track]);

  if (!open) return null;

  return (
    <div
      className="no-print fixed inset-0 z-[120] flex items-start justify-center bg-slate-950/60 px-3 pt-[8vh] pb-4 backdrop-blur-sm sm:px-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') onClose();
      }}
      role="presentation"
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="global-search-title"
        aria-describedby="global-search-description"
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-[#111A2E]"
      >
        <div className="border-b border-slate-100 p-4 dark:border-slate-800 sm:p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 id="global-search-title" className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                NetRota içinde ara
              </h2>
              <p id="global-search-description" className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Konu, soru, hazır test veya modül adıyla arayın.
              </p>
            </div>
            <button type="button" onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Aramayı kapat">
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <label htmlFor="netrota-global-search" className="sr-only">Arama metni</label>
          <div className="flex items-center gap-2 rounded-xl border border-slate-300 bg-slate-50 px-3 dark:border-slate-700 dark:bg-slate-900">
            <Search className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            <input
              id="netrota-global-search"
              type="search"
              ref={searchInputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Örn. paragraf, fotosentez, net analizi..."
              className="min-w-0 flex-1 border-0 bg-transparent py-3 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-0 dark:text-white"
            />
            <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-1 text-[10px] text-slate-500 dark:border-slate-700 dark:bg-slate-800 sm:inline">ESC</kbd>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label htmlFor="netrota-search-kind" className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">İçerik türü</label>
              <select id="netrota-search-kind" value={kind} onChange={(event) => setKind(event.target.value as SearchKind)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="all">Tüm içerik</option>
                <option value="modules">Modüller</option>
                <option value="topics">Konular</option>
                <option value="questions">Sorular</option>
                <option value="tests">Hazır testler</option>
              </select>
            </div>
            <div>
              <label htmlFor="netrota-search-track" className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Sınav türü</label>
              <select id="netrota-search-track" value={track} onChange={(event) => setTrack(event.target.value as SearchTrack)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="all">Tüm sınavlar</option>
                {TRACKS.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="netrota-search-subject" className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Ders</label>
              <select id="netrota-search-subject" value={subject} onChange={(event) => setSubject(event.target.value as SearchSubject)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="all">Tüm dersler</option>
                {SUBJECTS.map((item) => <option key={item.id} value={item.id}>{item.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="netrota-search-difficulty" className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">Zorluk</label>
              <select id="netrota-search-difficulty" value={difficulty} onChange={(event) => setDifficulty(event.target.value as SearchDifficulty)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                <option value="all">Tüm seviyeler</option>
                <option value="Kolay">Kolay</option>
                <option value="Orta">Orta</option>
                <option value="Zor">Zor</option>
              </select>
            </div>
          </div>
        </div>

        <div className="max-h-[48vh] space-y-1 overflow-y-auto p-2 sm:p-3" role="list" aria-label="Arama sonuçları">
          {results.length > 0 ? results.map((result) => (
            <button
              key={result.kind + '-' + result.id}
              type="button"
              role="listitem"
              onClick={() => {
                onNavigate(result.section);
                onClose();
              }}
              className="flex w-full min-w-0 items-start gap-3 rounded-xl px-3 py-3 text-left transition-colors hover:bg-blue-50 focus-visible:bg-blue-50 dark:hover:bg-blue-950/40 dark:focus-visible:bg-blue-950/40"
            >
              <span className="mt-0.5 shrink-0 rounded-md bg-blue-100 px-2 py-1 text-[10px] font-semibold text-blue-800 dark:bg-blue-950 dark:text-blue-200">{result.kind}</span>
              <span className="min-w-0 flex-1">
                <span className="block line-clamp-2 break-words text-sm font-semibold text-slate-900 dark:text-white">{result.title}</span>
                <span className="mt-1 block text-[11px] text-slate-500 dark:text-slate-400">{result.detail}</span>
              </span>
            </button>
          )) : (
            <div className="px-4 py-10 text-center">
              <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Eşleşme bulunamadı</p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Arama sözcüğünü veya sınav filtresini değiştirin.</p>
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3 text-[10px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <span role="status" aria-live="polite">{results.length} sonuç gösteriliyor</span>
          <span>Ctrl+K / ⌘K ile her yerden açılır</span>
        </div>
      </section>
    </div>
  );
};
