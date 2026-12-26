import type { AppState } from '../types';
import { createInitialReview } from '../learning/engine';

export const DEFAULT_APP_STATE: AppState = {
  profile: {
    fullName: 'Öğrenci',
    email: '',
    role: 'ogrenci',
    targetExam: 'YKS-TYT',
    targetSchool: '',
    targetNet: 0,
    dailyQuestionGoal: 30,
    examDate: '2027-06-20',
    usePhotoAvatar: true,
    streakDays: 0,
    totalStudyMinutes: 0,
    weeklySolvedHistory: [
      { day: 'Pzt', solved: 0, minutes: 0 },
      { day: 'Sal', solved: 0, minutes: 0 },
      { day: 'Çar', solved: 0, minutes: 0 },
      { day: 'Per', solved: 0, minutes: 0 },
      { day: 'Cum', solved: 0, minutes: 0 },
      { day: 'Cmt', solved: 0, minutes: 0 },
      { day: 'Paz', solved: 0, minutes: 0 },
    ],
    watermarkStyle: 'tiled-pattern',
    watermarkOpacity: 0.09,
    showCornerSeal: true,
    theme: 'light',
  },
  topicProgress: {},
  topicNotes: {},
  reviewProgress: {},
  customQuestions: [],
  questionReviews: {},
  completedTests: [],
  mockExams: [],
  errorBook: [],
  studyBlocks: [],
  activeExamSession: null,
  activeExamSessionClearedAt: null,
  completedExamSessionIds: [],
};

export const STORAGE_KEY = 'netrota_studio_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const errorBook = Array.isArray(parsed.errorBook) ? parsed.errorBook : DEFAULT_APP_STATE.errorBook;
    const reviewProgress = parsed.reviewProgress && typeof parsed.reviewProgress === 'object'
      ? { ...parsed.reviewProgress }
      : {};
    // Existing unresolved mistakes become review tasks during migration.
    errorBook.filter((entry) => !entry.resolved).forEach((entry) => {
      if (!reviewProgress[entry.questionId]) {
        reviewProgress[entry.questionId] = createInitialReview(entry.questionId);
      }
    });
    return {
      ...DEFAULT_APP_STATE,
      ...parsed,
      profile: {
        ...DEFAULT_APP_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      topicProgress: {
        ...DEFAULT_APP_STATE.topicProgress,
        ...(parsed.topicProgress ?? {}),
      },
      topicNotes: {
        ...DEFAULT_APP_STATE.topicNotes,
        ...(parsed.topicNotes ?? {}),
      },
      reviewProgress,
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      questionReviews: parsed.questionReviews && typeof parsed.questionReviews === 'object' ? parsed.questionReviews : {},
      completedTests: Array.isArray(parsed.completedTests) ? parsed.completedTests : DEFAULT_APP_STATE.completedTests,
      mockExams: Array.isArray(parsed.mockExams) ? parsed.mockExams : DEFAULT_APP_STATE.mockExams,
      errorBook,
      studyBlocks: Array.isArray(parsed.studyBlocks) ? parsed.studyBlocks : DEFAULT_APP_STATE.studyBlocks,
      activeExamSession: parsed.activeExamSession && typeof parsed.activeExamSession === 'object' ? parsed.activeExamSession : null,
      activeExamSessionClearedAt: typeof parsed.activeExamSessionClearedAt === 'string' ? parsed.activeExamSessionClearedAt : null,
      completedExamSessionIds: Array.isArray(parsed.completedExamSessionIds) ? parsed.completedExamSessionIds.filter((id): id is string => typeof id === 'string') : [],
    };
  } catch {
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues safely
  }
}

export function shuffleArray<T>(items: T[]): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

export function calcNet(correct: number, wrong: number, track: AppState['profile']['targetExam']): number {
  const divisor = track === 'LGS' ? 3 : 4;
  return Number((correct - wrong / divisor).toFixed(2));
}

export function getDaysUntil(isoDate: string): number {
  const target = new Date(isoDate + 'T09:00:00');
  const now = new Date();
  const diffMs = target.getTime() - now.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}
