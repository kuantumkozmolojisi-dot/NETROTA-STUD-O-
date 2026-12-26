import React from 'react';
import type { Question, QuestionVisual } from '../types';

interface QuestionVisualViewProps {
  visual?: QuestionVisual;
}

export const QuestionVisualView: React.FC<QuestionVisualViewProps> = ({ visual }) => {
  if (!visual) return null;

  if (visual.kind === 'table') {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3 sm:p-4 space-y-2">
        <figcaption className="text-sm font-semibold text-slate-800 dark:text-slate-100">{visual.title}</figcaption>
        {visual.caption && <p className="text-xs text-slate-500 dark:text-slate-400">{visual.caption}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[420px] text-xs sm:text-sm text-left border-collapse">
            <thead><tr>{visual.columns.map((column) => <th key={column} className="p-2 border-b border-slate-300 dark:border-slate-600 font-semibold text-slate-700 dark:text-slate-200">{column}</th>)}</tr></thead>
            <tbody>{visual.rows.map((row, rowIndex) => (
              <tr key={rowIndex} className="odd:bg-white/70 even:bg-slate-100/60 dark:odd:bg-slate-800/40 dark:even:bg-slate-800/15">
                {row.map((cell, cellIndex) => <td key={cellIndex} className="p-2 border-b border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 tabular-nums">{cell}</td>)}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </figure>
    );
  }

  if (visual.kind === 'map') {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3 sm:p-4 space-y-2">
        <figcaption className="text-sm font-semibold text-slate-800 dark:text-slate-100">{visual.title}</figcaption>
        <svg viewBox="0 0 100 70" role="img" aria-label={visual.title} className="w-full max-h-64">
          <path d="M4 31 L12 22 L20 23 L28 15 L38 20 L48 13 L57 18 L67 15 L76 22 L88 21 L96 30 L90 38 L95 45 L83 49 L72 45 L62 53 L50 47 L41 52 L31 45 L22 47 L14 42 L7 41 Z" fill="#dbeafe" stroke="#64748b" strokeWidth="1.2" />
          <path d="M4 31 L12 22 L20 23 L28 15 L38 20 L48 13 L57 18 L67 15 L76 22 L88 21 L96 30 L90 38 L95 45 L83 49 L72 45 L62 53 L50 47 L41 52 L31 45 L22 47 L14 42 L7 41 Z" fill="none" stroke="#64748b" strokeWidth="0.5" strokeDasharray="1.5 1.5" />
          {visual.markers.map((marker) => (
            <g key={marker.label}>
              <circle cx={marker.x} cy={marker.y} r="3.2" fill="#1d4ed8" stroke="#fff" strokeWidth="1" />
              <text x={marker.x} y={marker.y - 5} textAnchor="middle" fontSize="5" fontWeight="700" fill="#0f172a">{marker.label}</text>
              {marker.note && <text x={marker.x} y={marker.y + 8} textAnchor="middle" fontSize="3.4" fill="#334155">{marker.note}</text>}
            </g>
          ))}
          <text x="50" y="65" textAnchor="middle" fontSize="3.5" fill="currentColor">Şematik gösterim</text>
        </svg>
        {visual.caption && <p className="text-xs text-slate-500 dark:text-slate-400">{visual.caption}</p>}
      </figure>
    );
  }

  if (visual.kind === 'contour') {
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3 sm:p-4 space-y-2">
        <figcaption className="text-sm font-semibold text-slate-800 dark:text-slate-100">{visual.title}</figcaption>
        {visual.caption && <p className="text-xs text-slate-500 dark:text-slate-400">{visual.caption}</p>}
        <svg viewBox="0 0 100 66" role="img" aria-label={visual.title} className="w-full max-h-64">
          {visual.sites.map((site, index) => {
            const centerX = index === 0 ? 27 : 73;
            const centerY = 34;
            return <g key={site.label}>
              {[1, 2, 3, 4].map((level) => (
                <ellipse key={level} cx={centerX} cy={centerY} rx={site.spacing * level * 0.52} ry={site.spacing * level * 0.27} fill="none" stroke="#64748b" strokeWidth="0.75" />
              ))}
              <circle cx={centerX} cy={centerY} r="1.6" fill="#1d4ed8" />
              <text x={centerX} y="7" textAnchor="middle" fontSize="5" fontWeight="700" fill="currentColor">{site.label}</text>
            </g>;
          })}
          <text x="50" y="63" textAnchor="middle" fontSize="3.5" fill="currentColor">Eş yükselti aralığı: {visual.elevationInterval} m</text>
        </svg>
      </figure>
    );
  }

  if (visual.kind === 'bar') {
    const maxValue = Math.max(1, ...visual.values);
    const width = 620;
    const plotTop = 18;
    const plotBottom = 174;
    const chartHeight = plotBottom - plotTop;
    const slot = width / visual.values.length;
    return (
      <figure className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3 sm:p-4 space-y-2">
        <figcaption className="text-sm font-semibold text-slate-800 dark:text-slate-100">{visual.title}</figcaption>
        {visual.caption && <p className="text-xs text-slate-500 dark:text-slate-400">{visual.caption}</p>}
        <svg viewBox="0 0 650 210" role="img" aria-label={visual.title} className="w-full">
          {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
            const y = plotBottom - ratio * chartHeight;
            return <g key={ratio}><line x1="30" x2="635" y1={y} y2={y} stroke="#94a3b8" strokeOpacity="0.35" strokeDasharray="3 4" /><text x="22" y={y + 3} textAnchor="end" fontSize="9" fill="#64748b">{Math.round(maxValue * ratio)}</text></g>;
          })}
          {visual.values.map((value, index) => {
            const barHeight = value / maxValue * chartHeight;
            const x = 38 + index * slot + slot * 0.22;
            return <g key={visual.labels[index]}><rect x={x} y={plotBottom - barHeight} width={slot * 0.56} height={barHeight} rx="4" fill="#2563eb" /><text x={x + slot * 0.28} y={plotBottom - barHeight - 6} textAnchor="middle" fontSize="10" fill="currentColor">{value}{visual.unit ?? ''}</text><text x={x + slot * 0.28} y="194" textAnchor="middle" fontSize="10" fill="#64748b">{visual.labels[index]}</text></g>;
          })}
          <line x1="30" x2="635" y1={plotBottom} y2={plotBottom} stroke="#64748b" />
        </svg>
      </figure>
    );
  }

  if (visual.kind !== 'line') return null;

  const allValues = visual.series.flatMap((series) => series.values);
  const minValue = Math.min(0, ...allValues);
  const maxValue = Math.max(1, ...allValues);
  const valueRange = Math.max(1, maxValue - minValue);
  const xAt = (index: number) => 48 + index * (560 / Math.max(1, visual.labels.length - 1));
  const yAt = (value: number) => 18 + ((maxValue - value) / valueRange) * 142;
  const zeroY = yAt(0);
  return (
    <figure className="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3 sm:p-4 space-y-2">
      <figcaption className="text-sm font-semibold text-slate-800 dark:text-slate-100">{visual.title}</figcaption>
      {visual.caption && <p className="text-xs text-slate-500 dark:text-slate-400">{visual.caption}</p>}
      <svg viewBox="0 0 640 205" role="img" aria-label={visual.title} className="w-full">
        {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
          const y = 18 + ratio * 142;
          const value = maxValue - ratio * valueRange;
          return <g key={ratio}><line x1="42" x2="615" y1={y} y2={y} stroke="#94a3b8" strokeOpacity="0.3" strokeDasharray="3 4" /><text x="34" y={y + 3} textAnchor="end" fontSize="9" fill="#64748b">{Number(value.toFixed(1))}</text></g>;
        })}
        <line x1="42" x2="615" y1={zeroY} y2={zeroY} stroke="#64748b" strokeWidth="1.2" />
        {visual.series.map((series) => (
          <g key={series.name}>
            <polyline points={series.values.map((value, index) => xAt(index) + ',' + yAt(value)).join(' ')} fill="none" stroke="#2563eb" strokeWidth="2.8" strokeLinejoin="round" strokeLinecap="round" />
            {series.values.map((value, index) => <circle key={index} cx={xAt(index)} cy={yAt(value)} r="3.5" fill="#1d4ed8" stroke="white" strokeWidth="1" />)}
          </g>
        ))}
        {visual.labels.map((label, index) => <text key={String(label)} x={xAt(index)} y="184" textAnchor="middle" fontSize="10" fill="#64748b">{String(label)}</text>)}
      </svg>
      <div className="flex flex-wrap gap-3 text-[11px] text-slate-600 dark:text-slate-300">{visual.series.map((series) => <span key={series.name} className="inline-flex items-center gap-1.5"><span className="w-3 h-0.5 bg-blue-600" />{series.name}</span>)}</div>
    </figure>
  );
};

interface QuestionMetadataProps {
  question: Question;
}

export const QuestionMetadata: React.FC<QuestionMetadataProps> = ({ question }) => (
  <div className="space-y-2">
    <div className="flex flex-wrap gap-1.5">
      {(question.topicTags ?? [question.topicLabel]).map((tag) => <span key={tag} className="rounded-full px-2 py-1 bg-slate-100 dark:bg-slate-800 text-[10px] font-medium text-slate-600 dark:text-slate-300">{tag}</span>)}
      {(question.learningOutcomes ?? []).map((outcome) => <span key={outcome} className="rounded-md px-2 py-1 border border-blue-200 dark:border-blue-900/60 text-[10px] text-blue-800 dark:text-blue-300">{outcome}</span>)}
    </div>
    {question.source && <div className="text-[10px] text-slate-500 dark:text-slate-400">
      Kaynak: {question.source.url ? <a href={question.source.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">{question.source.title}</a> : question.source.title}
      {' · '}{question.verification?.status === 'independently-verified' ? 'Bağımsız doğrulandı' : question.verification?.status === 'author-checked' ? 'Yazar kontrolü tamamlandı' : 'Kaynak/cevap kontrolü bekliyor'}
    </div>}
  </div>
);
