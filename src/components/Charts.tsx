import React from 'react';

interface BarChartPoint {
  label: string;
  value: number;
  sublabel?: string;
}

interface WeeklyBarChartProps {
  data: BarChartPoint[];
  goal?: number;
  height?: number;
  unit?: string;
}

export const WeeklyBarChart: React.FC<WeeklyBarChartProps> = ({
  data,
  goal,
  height = 190,
  unit = 'soru',
}) => {
  const maxVal = Math.max(...data.map((d) => d.value), goal ?? 0, 20) * 1.15;
  const chartHeight = height - 42;
  const goalPct = goal ? Math.min(100, (goal / maxVal) * 100) : null;

  return (
    <div className="relative w-full" style={{ height }}>
      {/* Horizontal goal reference line */}
      {goalPct !== null && (
        <div
          className="absolute left-0 right-0 border-t border-dashed border-blue-500/45 pointer-events-none flex justify-end"
          style={{ bottom: `calc(28px + ${(goalPct / 100) * chartHeight}px)` }}
        >
          <span className="-mt-4 font-mono text-[10px] text-blue-700 dark:text-blue-300 bg-white/90 dark:bg-[#111A2E]/90 px-1 tabular-nums">
            Hedef: {goal}
          </span>
        </div>
      )}

      <div className="flex items-end justify-between gap-2 sm:gap-3 h-full pt-4 pb-7">
        {data.map((item) => {
          const pct = Math.max(4, (item.value / maxVal) * 100);
          const metGoal = goal ? item.value >= goal : false;
          return (
            <div key={item.label} className="flex-1 flex flex-col items-center h-full justify-end group">
              <div className="text-[11px] font-mono tabular-nums text-slate-600 dark:text-slate-300 mb-1.5 opacity-80 group-hover:opacity-100 transition-opacity">
                {item.value}
              </div>
              <div
                className="w-full max-w-[38px] rounded-t-md transition-all duration-200 relative"
                style={{ height: `${(pct / 100) * chartHeight}px` }}
                title={`${item.label}: ${item.value} ${unit}${item.sublabel ? ` (${item.sublabel})` : ''}`}
              >
                <div
                  className={`w-full h-full rounded-t-md transition-colors ${
                    metGoal
                      ? 'bg-blue-700 dark:bg-blue-500 group-hover:bg-blue-800 dark:group-hover:bg-blue-400'
                      : 'bg-slate-200 dark:bg-slate-700 group-hover:bg-blue-600/70 dark:group-hover:bg-blue-500/70'
                  }`}
                />
              </div>
              <span className="mt-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
                {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface LineChartPoint {
  label: string;
  value: number;
}

interface NetTrendLineChartProps {
  data: LineChartPoint[];
  targetValue?: number;
  height?: number;
}

export const NetTrendLineChart: React.FC<NetTrendLineChartProps> = ({
  data,
  targetValue,
  height = 220,
}) => {
  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center text-sm text-slate-500 dark:text-slate-400" style={{ height }}>
        Trend grafiği için en az bir deneme ekleyin.
      </div>
    );
  }

  const width = 640;
  const padLeft = 42;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 34;

  const allVals = [...data.map((d) => d.value), ...(targetValue !== undefined ? [targetValue] : [])];
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const minVal = Math.max(0, Math.floor((rawMin - 8) / 5) * 5);
  const maxVal = Math.ceil((rawMax + 8) / 5) * 5 || 10;
  const range = Math.max(10, maxVal - minVal);

  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const getX = (i: number) =>
    data.length === 1 ? padLeft + innerW / 2 : padLeft + (i / (data.length - 1)) * innerW;
  const getY = (val: number) => padTop + innerH - ((val - minVal) / range) * innerH;

  const linePath = data.map((d, i) => `${i === 0 ? 'M' : 'L'} ${getX(i)} ${getY(d.value)}`).join(' ');
  const areaPath =
    data.length > 1
      ? `${linePath} L ${getX(data.length - 1)} ${padTop + innerH} L ${getX(0)} ${padTop + innerH} Z`
      : '';

  const ticks = [minVal, Math.round(minVal + range / 2), maxVal];

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto overflow-visible"
      role="img"
      aria-label="Deneme net gelişim grafiği"
    >
      {/* Grid ticks */}
      {ticks.map((t) => (
        <g key={t}>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={getY(t)}
            y2={getY(t)}
            stroke="currentColor"
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="1"
          />
          <text
            x={padLeft - 8}
            y={getY(t) + 4}
            textAnchor="end"
            className="fill-slate-400 dark:fill-slate-500 text-[11px] font-mono tabular-nums"
          >
            {t}
          </text>
        </g>
      ))}

      {/* Target line */}
      {targetValue !== undefined && targetValue >= minVal && targetValue <= maxVal && (
        <g>
          <line
            x1={padLeft}
            x2={width - padRight}
            y1={getY(targetValue)}
            y2={getY(targetValue)}
            stroke="#059669"
            strokeWidth="1.5"
            strokeDasharray="5 5"
          />
          <text
            x={width - padRight}
            y={getY(targetValue) - 6}
            textAnchor="end"
            className="fill-emerald-700 dark:fill-emerald-400 text-[10px] font-mono tabular-nums"
          >
            Hedef {targetValue} net
          </text>
        </g>
      )}

      {/* Soft area */}
      {areaPath && (
        <path d={areaPath} fill="#1D4ED8" fillOpacity="0.08" />
      )}

      {/* Main stroke */}
      {data.length > 1 && (
        <path
          d={linePath}
          fill="none"
          stroke="#1D4ED8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Data points */}
      {data.map((d, i) => (
        <g key={`${d.label}-${i}`}>
          <circle
            cx={getX(i)}
            cy={getY(d.value)}
            r="4.5"
            className="fill-white dark:fill-[#111A2E] stroke-blue-700 dark:stroke-blue-400"
            strokeWidth="2.5"
          />
          <text
            x={getX(i)}
            y={getY(d.value) - 11}
            textAnchor="middle"
            className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-semibold tabular-nums"
          >
            {d.value}
          </text>
          <text
            x={getX(i)}
            y={height - 10}
            textAnchor="middle"
            className="fill-slate-500 dark:fill-slate-400 text-[11px]"
          >
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  );
};
