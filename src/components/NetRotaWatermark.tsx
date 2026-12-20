import React from 'react';
import type { WatermarkStyle } from '../types';

interface NetRotaWatermarkProps {
  style: WatermarkStyle;
  opacity?: number;
  code?: string;
}

/**
 * Signature NetRota Studio test watermark featuring a BIG geometric "N"
 * and official publisher stamp markings across exam sheets and printables.
 */
export const NetRotaWatermark: React.FC<NetRotaWatermarkProps> = ({
  style,
  opacity = 0.09,
  code = 'NR-TEST',
}) => {
  if (style === 'off') return null;

  const clampedOpacity = Math.min(0.24, Math.max(0.03, opacity));
  const patternId = `nr-tile-${code.replace(/[^a-zA-Z0-9]/g, '')}`;

  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0 print:opacity-100"
      aria-hidden="true"
    >
      {/* Tiled diagonal repeating NETROTA pattern */}
      {style === 'tiled-pattern' && (
        <svg
          className="absolute inset-0 w-full h-full text-blue-900 dark:text-blue-200"
          style={{ opacity: clampedOpacity * 0.72 }}
        >
          <defs>
            <pattern
              id={patternId}
              width="260"
              height="180"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(-24)"
            >
              <g transform="translate(18, 42)">
                <text
                  x="0"
                  y="36"
                  fill="currentColor"
                  fontFamily="'Bricolage Grotesque', sans-serif"
                  fontWeight="700"
                  fontSize="44"
                  letterSpacing="-1"
                >
                  N
                </text>
                <text
                  x="38"
                  y="24"
                  fill="currentColor"
                  fontFamily="'Bricolage Grotesque', sans-serif"
                  fontWeight="700"
                  fontSize="16"
                  letterSpacing="4"
                >
                  NETROTA
                </text>
                <text
                  x="39"
                  y="37"
                  fill="currentColor"
                  fontFamily="'IBM Plex Mono', monospace"
                  fontWeight="500"
                  fontSize="8.5"
                  letterSpacing="2"
                >
                  {code} · STUDIO
                </text>
              </g>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${patternId})`} />
        </svg>
      )}

      {/* Huge Central Big-N Official NETROTA Watermark Stamp */}
      {(style === 'seal-center' || style === 'tiled-pattern') && (
        <div
          className="absolute inset-0 flex items-center justify-center p-6"
          style={{ opacity: clampedOpacity * 1.15 }}
        >
          <div className="relative flex flex-col items-center justify-center -rotate-12 text-blue-950 dark:text-blue-200">
            <svg
              viewBox="0 0 360 360"
              className="w-[270px] h-[270px] sm:w-[340px] sm:h-[340px]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Double seal rings */}
              <circle cx="180" cy="180" r="168" stroke="currentColor" strokeWidth="6" />
              <circle cx="180" cy="180" r="154" stroke="currentColor" strokeWidth="2" strokeDasharray="6 6" />
              {/* Huge Bold Geometric Letter N */}
              <path
                d="M104 238V114H142L218 202V114H256V238H218L142 150V238H104Z"
                fill="currentColor"
              />
              {/* Bottom crisp NETROTA label bar */}
              <rect x="64" y="256" width="232" height="32" rx="4" fill="currentColor" />
              <text
                x="180"
                y="278"
                textAnchor="middle"
                className="fill-white dark:fill-[#111A2E]"
                fontFamily="'Bricolage Grotesque', sans-serif"
                fontWeight="700"
                fontSize="20"
                letterSpacing="6"
              >
                NETROTA
              </text>
              {/* Top arc text label */}
              <text
                x="180"
                y="84"
                textAnchor="middle"
                fill="currentColor"
                fontFamily="'IBM Plex Mono', monospace"
                fontWeight="600"
                fontSize="13"
                letterSpacing="4"
              >
                ONAYLI TEST DAMGASI
              </text>
              <text
                x="180"
                y="314"
                textAnchor="middle"
                fill="currentColor"
                fontFamily="'IBM Plex Mono', monospace"
                fontWeight="600"
                fontSize="11"
                letterSpacing="2.5"
              >
                {code}
              </text>
            </svg>
          </div>
        </div>
      )}

      {/* Corner-only subtle big N mark */}
      {style === 'corner-badge' && (
        <div
          className="absolute bottom-6 right-6 text-blue-900 dark:text-blue-200"
          style={{ opacity: clampedOpacity * 1.45 }}
        >
          <svg viewBox="0 0 180 180" className="w-40 h-40 -rotate-12" fill="none">
            <circle cx="90" cy="90" r="82" stroke="currentColor" strokeWidth="4" />
            <circle cx="90" cy="90" r="74" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" />
            <path d="M56 116V56H74L106 96V56H124V116H106L74 76V116H56Z" fill="currentColor" />
            <text
              x="90"
              y="138"
              textAnchor="middle"
              fill="currentColor"
              fontFamily="'Bricolage Grotesque', sans-serif"
              fontWeight="700"
              fontSize="16"
              letterSpacing="3"
            >
              NETROTA
            </text>
          </svg>
        </div>
      )}
    </div>
  );
};

interface NetRotaCornerSealProps {
  code?: string;
  compact?: boolean;
}

/**
 * Visible official stamp seal printed on test booklet headers & result certificates.
 */
export const NetRotaCornerSeal: React.FC<NetRotaCornerSealProps> = ({
  code = 'NR-STD',
  compact = false,
}) => {
  return (
    <div
      className={`inline-flex items-center gap-2.5 border border-blue-700/35 dark:border-blue-400/35 rounded-lg bg-blue-50/70 dark:bg-blue-950/40 select-none shrink-0 ${
        compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
      }`}
    >
      <div
        className={`flex items-center justify-center rounded bg-blue-700 text-white font-display font-bold leading-none shrink-0 ${
          compact ? 'w-7 h-7 text-lg' : 'w-9 h-9 text-2xl'
        }`}
      >
        N
      </div>
      <div className="leading-tight">
        <div
          className={`font-display font-bold tracking-[0.16em] text-blue-900 dark:text-blue-100 whitespace-nowrap ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        >
          NETROTA
        </div>
        <div className="font-mono text-[10px] text-blue-700/80 dark:text-blue-300/80 tabular-nums whitespace-nowrap">
          {code}
        </div>
      </div>
    </div>
  );
};
