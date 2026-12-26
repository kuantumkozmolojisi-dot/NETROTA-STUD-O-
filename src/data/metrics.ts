import type { DayOfWeek, UserProfile } from '../types';

const DAY_LABELS: DayOfWeek[] = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];

export function getLocalDateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

/** Returns a rolling seven-day window keyed by calendar date, never weekday alone. */
export function normalizeWeeklyHistory(
  history: UserProfile['weeklySolvedHistory'] = [],
  anchor: Date = new Date(),
): UserProfile['weeklySolvedHistory'] {
  const byDate = new Map<string, UserProfile['weeklySolvedHistory'][number]>();
  for (const item of history) {
    if (typeof item.date === 'string' && /^\\d{4}-\\d{2}-\\d{2}$/.test(item.date)) {
      byDate.set(item.date, item);
    }
  }

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate() - 6 + index);
    const key = getLocalDateKey(date);
    const existing = byDate.get(key);
    return {
      date: key,
      day: DAY_LABELS[date.getDay()],
      solved: Math.max(0, existing?.solved ?? 0),
      minutes: Math.max(0, existing?.minutes ?? 0),
    };
  });
}

/** Records only attempted questions; blanks do not advance the daily question goal. */
export function recordStudyActivity(
  profile: UserProfile,
  questionsAttempted: number,
  minutesStudied: number,
  now: Date = new Date(),
): UserProfile {
  const solved = Number.isFinite(questionsAttempted) ? Math.max(0, Math.floor(questionsAttempted)) : 0;
  const minutes = Number.isFinite(minutesStudied) ? Math.max(0, Math.floor(minutesStudied)) : 0;
  const active = solved > 0 || minutes > 0;
  const today = getLocalDateKey(now);
  const yesterdayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1);
  const yesterday = getLocalDateKey(yesterdayDate);
  const previousStudyDate = profile.lastStudyDate ?? '';

  let streakDays = profile.streakDays;
  if (active && previousStudyDate !== today) {
    streakDays = previousStudyDate === yesterday ? profile.streakDays + 1 : 1;
  }

  const weeklySolvedHistory = normalizeWeeklyHistory(profile.weeklySolvedHistory, now).map((entry) =>
    entry.date === today
      ? { ...entry, solved: entry.solved + solved, minutes: entry.minutes + minutes }
      : entry,
  );

  return {
    ...profile,
    streakDays,
    lastStudyDate: active ? today : previousStudyDate,
    totalStudyMinutes: profile.totalStudyMinutes + minutes,
    weeklySolvedHistory,
  };
}
