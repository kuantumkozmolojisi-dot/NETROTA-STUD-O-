import type { AppState } from '../types';
import { normalizeWeeklyHistory } from './metrics';
import { isAppState, isValidQuestion } from './state';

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
    lastStudyDate: '',
    weeklySolvedHistory: normalizeWeeklyHistory(),
    watermarkStyle: 'tiled-pattern',
    watermarkOpacity: 0.09,
    showCornerSeal: true,
    theme: 'light',
  },
  topicProgress: {},
  topicNotes: {},
  customQuestions: [],
  completedTests: [],
  mockExams: [],
  errorBook: [],
  studyBlocks: [],
};

export const STORAGE_KEY = 'netrota_studio_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return DEFAULT_APP_STATE;
    const saved = parsed as Partial<AppState>;

    const candidate = {
      ...DEFAULT_APP_STATE,
      ...saved,
      profile: {
        ...DEFAULT_APP_STATE.profile,
        ...(saved.profile ?? {}),
        lastStudyDate: saved.profile?.lastStudyDate ?? '',
        // Legacy weekday-only data cannot be assigned to a real date safely.
        weeklySolvedHistory: normalizeWeeklyHistory(saved.profile?.weeklySolvedHistory ?? []),
      },
      topicProgress: { ...DEFAULT_APP_STATE.topicProgress, ...(saved.topicProgress ?? {}) },
      topicNotes: { ...DEFAULT_APP_STATE.topicNotes, ...(saved.topicNotes ?? {}) },
      customQuestions: Array.isArray(saved.customQuestions)
        ? saved.customQuestions.filter(isValidQuestion)
        : [],
      completedTests: Array.isArray(saved.completedTests) ? saved.completedTests : [],
      mockExams: Array.isArray(saved.mockExams) ? saved.mockExams : [],
      errorBook: Array.isArray(saved.errorBook) ? saved.errorBook : [],
      studyBlocks: Array.isArray(saved.studyBlocks) ? saved.studyBlocks : [],
    };

    return isAppState(candidate) ? candidate : DEFAULT_APP_STATE;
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
