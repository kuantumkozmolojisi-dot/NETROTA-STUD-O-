import type { ReviewProgress, ReviewRating } from '../types';

export function localDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function dateAfterDays(date: Date, days: number): string {
  const next = new Date(date);
  next.setHours(12, 0, 0, 0);
  next.setDate(next.getDate() + days);
  return localDateKey(next);
}

export function createInitialReview(questionId: string, now: Date = new Date()): ReviewProgress {
  return {
    questionId,
    dueAt: dateAfterDays(now, 1),
    intervalDays: 1,
    easeFactor: 2.5,
    repetitions: 0,
  };
}

/**
 * SM-2 inspired scheduling. "Again" restarts the learning step; harder cards
 * grow slowly, while easy recalls receive a longer interval.
 */
export function rateReview(
  current: ReviewProgress | undefined,
  questionId: string,
  rating: ReviewRating,
  now: Date = new Date(),
): ReviewProgress {
  const previous = current ?? createInitialReview(questionId, now);
  let intervalDays = previous.intervalDays;
  let easeFactor = previous.easeFactor;
  let repetitions = previous.repetitions;

  if (rating === 'again') {
    intervalDays = 1;
    repetitions = 0;
    easeFactor = Math.max(1.3, easeFactor - 0.2);
  } else if (rating === 'hard') {
    intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    repetitions += 1;
    easeFactor = Math.max(1.3, easeFactor - 0.15);
  } else if (rating === 'good') {
    intervalDays = repetitions === 0 ? 1 : repetitions === 1 ? 3 : Math.max(1, Math.round(intervalDays * easeFactor));
    repetitions += 1;
  } else {
    intervalDays = repetitions === 0 ? 2 : repetitions === 1 ? 5 : Math.max(2, Math.round(intervalDays * easeFactor * 1.3));
    repetitions += 1;
    easeFactor = Math.min(3.2, easeFactor + 0.15);
  }

  return {
    questionId,
    dueAt: dateAfterDays(now, intervalDays),
    intervalDays,
    easeFactor: Number(easeFactor.toFixed(2)),
    repetitions,
    lastReviewedAt: now.toISOString(),
    lastRating: rating,
  };
}
