import type { AppState } from '../types';

export const DEFAULT_APP_STATE: AppState = {
  profile: {
    fullName: 'Elif Yılmaz',
    email: 'elif.yilmaz@netrota.edu.tr',
    role: 'ogrenci',
    targetExam: 'YKS-TYT',
    targetSchool: 'İTÜ — Bilgisayar Mühendisliği',
    targetNet: 95,
    dailyQuestionGoal: 120,
    examDate: '2027-06-20',
    usePhotoAvatar: true,
    streakDays: 14,
    totalStudyMinutes: 1480,
    weeklySolvedHistory: [
      { day: 'Pzt', solved: 95, minutes: 185 },
      { day: 'Sal', solved: 118, minutes: 220 },
      { day: 'Çar', solved: 84, minutes: 160 },
      { day: 'Per', solved: 132, minutes: 245 },
      { day: 'Cum', solved: 110, minutes: 205 },
      { day: 'Cmt', solved: 146, minutes: 270 },
      { day: 'Paz', solved: 68, minutes: 125 },
    ],
    watermarkStyle: 'tiled-pattern',
    watermarkOpacity: 0.09,
    showCornerSeal: true,
    theme: 'light',
  },
  topicProgress: {
    'tyt-tr-1': 'tamamlandi',
    'tyt-tr-2': 'calisiliyor',
    'tyt-tr-3': 'tamamlandi',
    'tyt-mat-1': 'tamamlandi',
    'tyt-mat-2': 'calisiliyor',
    'tyt-mat-3': 'tekrar',
    'tyt-fiz-1': 'tamamlandi',
    'tyt-fiz-2': 'calisiliyor',
    'tyt-kim-1': 'tamamlandi',
    'tyt-kim-2': 'baslanmadi',
    'tyt-biy-1': 'calisiliyor',
    'tyt-tar-1': 'tamamlandi',
    'tyt-cog-1': 'baslanmadi',
    'ayt-mat-1': 'baslanmadi',
    'ayt-mat-2': 'calisiliyor',
    'ayt-edb-1': 'baslanmadi',
    'lgs-mat-1': 'baslanmadi',
    'lgs-tr-1': 'baslanmadi',
    'lgs-ing-1': 'baslanmadi',
    'kpss-tar-1': 'baslanmadi',
    'kpss-cog-1': 'baslanmadi',
  },
  topicNotes: {
    'tyt-mat-2': 'Hız problemlerinde birim çevirmeyi (km/sa → m/dk) soru başında kontrol et.',
    'tyt-tr-2': 'Paragraf sorularını 45 saniye hedefiyle süre tutarak çöz.',
  },
  customQuestions: [],
  completedTests: [
    {
      id: 'ct-seed-1',
      presetTitle: 'TYT Matematik Temel ve Problemler',
      code: 'NR-MAT-104',
      track: 'YKS-TYT',
      subject: 'matematik',
      date: '2026-12-18',
      durationSeconds: 742,
      totalQuestions: 6,
      correct: 5,
      wrong: 1,
      blank: 0,
      net: 4.75,
      accuracy: 83,
      questionIds: ['q-tyt-mat-1', 'q-tyt-mat-2', 'q-tyt-mat-3', 'q-tyt-mat-4', 'q-tyt-mat-5', 'q-tyt-mat-6'],
      answers: {
        'q-tyt-mat-1': 0,
        'q-tyt-mat-2': 2,
        'q-tyt-mat-3': 2,
        'q-tyt-mat-4': 1,
        'q-tyt-mat-5': 1,
        'q-tyt-mat-6': 2,
      },
    },
    {
      id: 'ct-seed-2',
      presetTitle: 'TYT Türkçe Anlam ve Dil Bilgisi',
      code: 'NR-TR-202',
      track: 'YKS-TYT',
      subject: 'turkce',
      date: '2026-12-19',
      durationSeconds: 488,
      totalQuestions: 5,
      correct: 4,
      wrong: 1,
      blank: 0,
      net: 3.75,
      accuracy: 80,
      questionIds: ['q-tyt-tr-1', 'q-tyt-tr-2', 'q-tyt-tr-3', 'q-tyt-tr-4', 'q-tyt-tr-5'],
      answers: {
        'q-tyt-tr-1': 1,
        'q-tyt-tr-2': 2,
        'q-tyt-tr-3': 2,
        'q-tyt-tr-4': 0,
        'q-tyt-tr-5': 1,
      },
    },
  ],
  mockExams: [
    {
      id: 'me-1',
      name: 'NetRota TYT Deneme 1',
      publisher: 'NetRota Yayınları',
      track: 'YKS-TYT',
      date: '2026-11-08',
      totalCorrect: 76,
      totalWrong: 22,
      totalBlank: 22,
      totalNet: 70.5,
      subjects: [
        { subject: 'turkce', correct: 28, wrong: 8, blank: 4, net: 26 },
        { subject: 'matematik', correct: 22, wrong: 6, blank: 12, net: 20.5 },
        { subject: 'fizik', correct: 4, wrong: 2, blank: 1, net: 3.5 },
        { subject: 'kimya', correct: 5, wrong: 1, blank: 1, net: 4.75 },
        { subject: 'biyoloji', correct: 4, wrong: 2, blank: 0, net: 3.5 },
        { subject: 'tarih', correct: 4, wrong: 1, blank: 0, net: 3.75 },
        { subject: 'cografya', correct: 9, wrong: 2, blank: 4, net: 8.5 },
      ],
      note: 'Matematik süre yönetimi geliştirilmeli.',
    },
    {
      id: 'me-2',
      name: 'NetRota TYT Deneme 2',
      publisher: 'NetRota Yayınları',
      track: 'YKS-TYT',
      date: '2026-11-22',
      totalCorrect: 82,
      totalWrong: 18,
      totalBlank: 20,
      totalNet: 77.5,
      subjects: [
        { subject: 'turkce', correct: 31, wrong: 6, blank: 3, net: 29.5 },
        { subject: 'matematik', correct: 24, wrong: 5, blank: 11, net: 22.75 },
        { subject: 'fizik', correct: 5, wrong: 1, blank: 1, net: 4.75 },
        { subject: 'kimya', correct: 5, wrong: 2, blank: 0, net: 4.5 },
        { subject: 'biyoloji', correct: 4, wrong: 2, blank: 0, net: 3.5 },
        { subject: 'tarih', correct: 4, wrong: 1, blank: 0, net: 3.75 },
        { subject: 'cografya', correct: 9, wrong: 1, blank: 5, net: 8.75 },
      ],
      note: 'Türkçe paragraf hızı arttı, +3.5 net.',
    },
    {
      id: 'me-3',
      name: 'Türkiye Geneli Prova 3',
      publisher: 'NetRota Akademi',
      track: 'YKS-TYT',
      date: '2026-12-06',
      totalCorrect: 88,
      totalWrong: 14,
      totalBlank: 18,
      totalNet: 84.5,
      subjects: [
        { subject: 'turkce', correct: 33, wrong: 5, blank: 2, net: 31.75 },
        { subject: 'matematik', correct: 27, wrong: 4, blank: 9, net: 26 },
        { subject: 'fizik', correct: 5, wrong: 1, blank: 1, net: 4.75 },
        { subject: 'kimya', correct: 6, wrong: 1, blank: 0, net: 5.75 },
        { subject: 'biyoloji', correct: 5, wrong: 1, blank: 0, net: 4.75 },
        { subject: 'tarih', correct: 4, wrong: 1, blank: 0, net: 3.75 },
        { subject: 'cografya', correct: 8, wrong: 1, blank: 6, net: 7.75 },
      ],
      note: 'En iyi matematik performansı, hedefe 10.5 net kaldı.',
    },
    {
      id: 'me-4',
      name: 'NetRota Yıl Sonu Denemesi',
      publisher: 'NetRota Yayınları',
      track: 'YKS-TYT',
      date: '2026-12-17',
      totalCorrect: 92,
      totalWrong: 13,
      totalBlank: 15,
      totalNet: 88.75,
      subjects: [
        { subject: 'turkce', correct: 34, wrong: 4, blank: 2, net: 33 },
        { subject: 'matematik', correct: 29, wrong: 4, blank: 7, net: 28 },
        { subject: 'fizik', correct: 6, wrong: 1, blank: 0, net: 5.75 },
        { subject: 'kimya', correct: 6, wrong: 1, blank: 0, net: 5.75 },
        { subject: 'biyoloji', correct: 5, wrong: 1, blank: 0, net: 4.75 },
        { subject: 'tarih', correct: 4, wrong: 1, blank: 0, net: 3.75 },
        { subject: 'cografya', correct: 8, wrong: 1, blank: 6, net: 7.75 },
      ],
      note: 'Fen bölümünde dikkatsizlik azaldı. İstikrarlı yükseliş.',
    },
  ],
  errorBook: [
    {
      questionId: 'q-tyt-mat-5',
      addedAt: '2026-12-18',
      testTitle: 'TYT Matematik Temel ve Problemler',
      selectedIndex: 1,
      note: 'Boş kalan sıra sayısını çıkarırken 2·x yerine 3(x−2) eşitliğini yanlış kurmuşum.',
      resolved: false,
      attempts: 1,
    },
    {
      questionId: 'q-tyt-tr-4',
      addedAt: '2026-12-19',
      testTitle: 'TYT Türkçe Anlam ve Dil Bilgisi',
      selectedIndex: 0,
      note: 'Sıralı cümlelerde virgül varsa ayıraç olarak noktalı virgül kullanılır; iki nokta değil.',
      resolved: false,
      attempts: 1,
    },
  ],
  studyBlocks: [
    { id: 'sb-1', day: 'Pzt', subject: 'turkce', title: 'Paragraf Hız Seti (30 Soru)', durationMinutes: 45, targetQuestions: 30, completed: true, timeSlot: '09:00' },
    { id: 'sb-2', day: 'Pzt', subject: 'matematik', title: 'Sayı & Kesir Problemleri', durationMinutes: 90, targetQuestions: 40, completed: true, timeSlot: '10:30' },
    { id: 'sb-3', day: 'Sal', subject: 'fizik', title: 'Elektrik Devreleri Tekrar', durationMinutes: 60, targetQuestions: 25, completed: true, timeSlot: '14:00' },
    { id: 'sb-4', day: 'Çar', subject: 'matematik', title: 'Fonksiyonlar Soru Çözümü', durationMinutes: 75, targetQuestions: 35, completed: true, timeSlot: '10:00' },
    { id: 'sb-5', day: 'Per', subject: 'kimya', title: 'Mol Kavramı Konu Özeti', durationMinutes: 60, targetQuestions: 25, completed: false, timeSlot: '16:00' },
    { id: 'sb-6', day: 'Cum', subject: 'biyoloji', title: 'Hücre Organelleri Test', durationMinutes: 50, targetQuestions: 30, completed: false, timeSlot: '11:00' },
    { id: 'sb-7', day: 'Cmt', subject: 'matematik', title: 'Haftalık Karma TYT Deneme', durationMinutes: 165, targetQuestions: 120, completed: false, timeSlot: '09:30' },
    { id: 'sb-8', day: 'Paz', subject: 'turkce', title: 'Hata Defteri Genel Tekrar', durationMinutes: 60, targetQuestions: 20, completed: false, timeSlot: '13:30' },
  ],
};

export const STORAGE_KEY = 'netrota_studio_state_v1';

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_APP_STATE;
    const parsed = JSON.parse(raw) as Partial<AppState>;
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
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      completedTests: Array.isArray(parsed.completedTests) ? parsed.completedTests : DEFAULT_APP_STATE.completedTests,
      mockExams: Array.isArray(parsed.mockExams) ? parsed.mockExams : DEFAULT_APP_STATE.mockExams,
      errorBook: Array.isArray(parsed.errorBook) ? parsed.errorBook : DEFAULT_APP_STATE.errorBook,
      studyBlocks: Array.isArray(parsed.studyBlocks) ? parsed.studyBlocks : DEFAULT_APP_STATE.studyBlocks,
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
