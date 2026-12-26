export type ExamTrack = 'YKS-TYT' | 'YKS-AYT' | 'LGS' | 'KPSS';

export type SubjectId =
  | 'matematik'
  | 'turkce'
  | 'fizik'
  | 'kimya'
  | 'biyoloji'
  | 'tarih'
  | 'cografya'
  | 'edebiyat'
  | 'ingilizce';

export type Difficulty = 'Kolay' | 'Orta' | 'Zor';

export type TopicStatus = 'baslanmadi' | 'calisiliyor' | 'tamamlandi' | 'tekrar';

export type WatermarkStyle = 'seal-center' | 'tiled-pattern' | 'corner-badge' | 'off';

export type UserRole = 'ogrenci' | 'veli' | 'koc';

export type NavSection =
  | 'panel'
  | 'konular'
  | 'ogrenme'
  | 'testler'
  | 'denemeler'
  | 'hatadefteri'
  | 'program'
  | 'kullanici'
  | 'sosyal';

export interface SubjectMeta {
  id: SubjectId;
  label: string;
  shortLabel: string;
  tracks: ExamTrack[];
  defaultQuestionCount: number;
  colorClass: string;
  dotColor: string;
}

export interface Topic {
  id: string;
  track: ExamTrack;
  subject: SubjectId;
  title: string;
  order: number;
  estimatedMinutes: number;
  summary: string;
  keyPoints: string[];
  formula?: string;
}

export type QuestionReviewStatus = 'pending' | 'approved' | 'rejected';
export type QuestionVerificationStatus = 'needs-review' | 'author-checked' | 'independently-verified';

export interface QuestionSource {
  title: string;
  publisher: string;
  url?: string;
  accessedAt?: string;
  note: string;
}

export type QuestionVisual =
  | { kind: 'table'; title: string; caption?: string; columns: string[]; rows: (string | number)[][] }
  | { kind: 'bar'; title: string; caption?: string; labels: string[]; values: number[]; unit?: string }
  | { kind: 'line'; title: string; caption?: string; labels: (string | number)[]; series: { name: string; values: number[] }[]; unit?: string }
  | { kind: 'map'; title: string; caption?: string; markers: { label: string; x: number; y: number; note?: string }[] }
  | { kind: 'contour'; title: string; caption?: string; sites: { label: string; spacing: number }[]; elevationInterval: number };

export interface Question {
  id: string;
  track: ExamTrack;
  subject: SubjectId;
  topicId?: string;
  topicLabel: string;
  difficulty: Difficulty;
  stem: string;
  passage?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  optionExplanations?: string[];
  topicTags?: string[];
  learningOutcomes?: string[];
  assessmentSkills?: string[];
  explanationSteps?: string[];
  hints?: string[];
  optionMisconceptions?: string[];
  reinforcementIds?: string[];
  visual?: QuestionVisual;
  source?: QuestionSource;
  verification?: { status: QuestionVerificationStatus; note: string; checkedAt?: string };
  reviewStatus?: QuestionReviewStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  isCustom?: boolean;
}

export interface TestPreset {
  id: string;
  title: string;
  subtitle: string;
  track: ExamTrack;
  subject: SubjectId | 'karma';
  difficulty: Difficulty | 'Karma';
  questionCount: number;
  durationMinutes: number;
  code: string;
}

export interface CompletedTest {
  id: string;
  presetTitle: string;
  code: string;
  track: ExamTrack;
  subject: SubjectId | 'karma';
  date: string;
  durationSeconds: number;
  totalQuestions: number;
  correct: number;
  wrong: number;
  blank: number;
  net: number;
  accuracy: number;
  questionIds: string[];
  answers: Record<string, number | undefined>;
  /** Active seconds spent on each question in a completed test. */
  questionDurations?: Record<string, number>;
  correctAnswers?: Record<string, number>;
}

export interface MockSubjectScore {
  subject: SubjectId;
  correct: number;
  wrong: number;
  blank: number;
  net: number;
}

export interface MockExam {
  id: string;
  name: string;
  publisher: string;
  track: ExamTrack;
  date: string;
  totalCorrect: number;
  totalWrong: number;
  totalBlank: number;
  totalNet: number;
  subjects: MockSubjectScore[];
  note?: string;
}

export interface ErrorEntry {
  questionId: string;
  addedAt: string;
  testTitle: string;
  selectedIndex?: number;
  note: string;
  resolved: boolean;
  attempts: number;
}

export type ReviewRating = 'again' | 'hard' | 'good' | 'easy';

export interface ReviewProgress {
  questionId: string;
  dueAt: string;
  intervalDays: number;
  easeFactor: number;
  repetitions: number;
  lastReviewedAt?: string;
  lastRating?: ReviewRating;
}

export type DayOfWeek = 'Pzt' | 'Sal' | 'Çar' | 'Per' | 'Cum' | 'Cmt' | 'Paz';

export interface StudyBlock {
  id: string;
  day: DayOfWeek;
  subject: SubjectId;
  title: string;
  durationMinutes: number;
  targetQuestions: number;
  completed: boolean;
  timeSlot: string;
}

export interface UserProfile {
  fullName: string;
  email: string;
  role: UserRole;
  targetExam: ExamTrack;
  targetSchool: string;
  targetNet: number;
  dailyQuestionGoal: number;
  examDate: string;
  usePhotoAvatar: boolean;
  streakDays: number;
  totalStudyMinutes: number;
  weeklySolvedHistory: { day: DayOfWeek; solved: number; minutes: number }[];
  watermarkStyle: WatermarkStyle;
  watermarkOpacity: number;
  showCornerSeal: boolean;
  theme: 'light' | 'dark';
}

export interface AppState {
  profile: UserProfile;
  topicProgress: Record<string, TopicStatus>;
  topicNotes: Record<string, string>;
  reviewProgress: Record<string, ReviewProgress>;
  customQuestions: Question[];
  questionReviews: Record<string, QuestionReviewStatus>;
  completedTests: CompletedTest[];
  mockExams: MockExam[];
  errorBook: ErrorEntry[];
  studyBlocks: StudyBlock[];
}
