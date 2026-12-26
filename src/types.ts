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
  | 'testler'
  | 'denemeler'
  | 'hatadefteri'
  | 'program'
  | 'kullanici'
  | 'yazareser';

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
  lastStudyDate: string;
  totalStudyMinutes: number;
  weeklySolvedHistory: { date?: string; day: DayOfWeek; solved: number; minutes: number }[];
  watermarkStyle: WatermarkStyle;
  watermarkOpacity: number;
  showCornerSeal: boolean;
  theme: 'light' | 'dark';
}

export interface AppState {
  profile: UserProfile;
  topicProgress: Record<string, TopicStatus>;
  topicNotes: Record<string, string>;
  customQuestions: Question[];
  completedTests: CompletedTest[];
  mockExams: MockExam[];
  errorBook: ErrorEntry[];
  studyBlocks: StudyBlock[];
}
