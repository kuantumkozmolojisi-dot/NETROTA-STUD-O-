import type { AppState, Question } from '../types';
import { SUBJECTS, TOPICS } from './topics';

const TRACKS = new Set(['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS']);
const SUBJECT_IDS = new Set<string>(SUBJECTS.map((subject) => subject.id));
const TOPIC_BY_ID = new Map(TOPICS.map((topic) => [topic.id, topic] as const));
const REVIEW_STATUSES = new Set(['pending', 'approved', 'rejected']);
const VERIFICATION_STATUSES = new Set(['needs-review', 'author-checked', 'independently-verified']);

export interface IntegrityIssue {
  path: string;
  message: string;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const normalized = (value: string) => value.trim().toLocaleLowerCase('tr-TR').replace(/\\s+/g, ' ');

export function validateQuestionStructure(value: unknown, path = 'question'): IntegrityIssue[] {
  const issues: IntegrityIssue[] = [];
  if (!isRecord(value)) return [{ path, message: 'Soru bir nesne olmalı.' }];
  const q = value;
  const requiredText = ['id', 'topicLabel', 'stem', 'explanation'] as const;
  for (const key of requiredText) {
    if (typeof q[key] !== 'string' || !q[key].trim()) issues.push({ path: `${path}.${key}`, message: 'Zorunlu metin alanı boş veya geçersiz.' });
  }
  if (typeof q.track !== 'string' || !TRACKS.has(q.track)) issues.push({ path: `${path}.track`, message: 'Geçersiz sınav türü.' });
  if (typeof q.subject !== 'string' || !SUBJECT_IDS.has(q.subject)) issues.push({ path: `${path}.subject`, message: 'Geçersiz ders kimliği.' });
  if (typeof q.track === 'string' && typeof q.subject === 'string') {
    const subject = SUBJECTS.find((item) => item.id === q.subject);
    if (subject && !subject.tracks.includes(q.track as Question['track'])) issues.push({ path, message: 'Ders ve sınav türü birbiriyle uyumsuz.' });
  }
  if (typeof q.topicId === 'string' && q.topicId) {
    const topic = TOPIC_BY_ID.get(q.topicId);
    if (!topic) issues.push({ path: `${path}.topicId`, message: 'Konu kimliği müfredat kataloğunda bulunamadı.' });
    else if (topic.track !== q.track || topic.subject !== q.subject) issues.push({ path: `${path}.topicId`, message: 'Konu, ders veya sınav türüyle uyuşmuyor.' });
  }
  if (!Array.isArray(q.options) || ![4, 5].includes(q.options.length) || q.options.some((item) => typeof item !== 'string' || !item.trim())) {
    issues.push({ path: `${path}.options`, message: 'Dört veya beş adet boş olmayan metin seçeneği gerekli.' });
  } else {
    const options = q.options.map(normalized);
    if (new Set(options).size !== options.length) issues.push({ path: `${path}.options`, message: 'Seçenekler yineleniyor.' });
    if (!Number.isInteger(q.correctIndex) || (q.correctIndex as number) < 0 || (q.correctIndex as number) >= options.length) {
      issues.push({ path: `${path}.correctIndex`, message: 'Cevap anahtarı geçersiz veya seçeneklerle uyumsuz.' });
    }
  }
  if (q.passage !== undefined && typeof q.passage !== 'string') issues.push({ path: `${path}.passage`, message: 'Parça alanı metin olmalı.' });
  if (q.optionExplanations !== undefined && (!Array.isArray(q.optionExplanations) || q.optionExplanations.length !== (Array.isArray(q.options) ? q.options.length : -1) || q.optionExplanations.some((item) => typeof item !== 'string' || !item.trim()))) {
    issues.push({ path: `${path}.optionExplanations`, message: 'Seçenek açıklamaları seçeneklerle eşleşmeli ve boş olmamalı.' });
  }
  if (q.learningOutcomes !== undefined && (!Array.isArray(q.learningOutcomes) || q.learningOutcomes.some((item) => typeof item !== 'string' || !item.trim()))) {
    issues.push({ path: `${path}.learningOutcomes`, message: 'Kazanım listesi geçersiz.' });
  }
  if (q.reviewStatus !== undefined && (typeof q.reviewStatus !== 'string' || !REVIEW_STATUSES.has(q.reviewStatus))) {
    issues.push({ path: `${path}.reviewStatus`, message: 'Editör durumu geçersiz.' });
  }
  if (q.verification !== undefined) {
    if (!isRecord(q.verification) || typeof q.verification.status !== 'string' || !VERIFICATION_STATUSES.has(q.verification.status) || typeof q.verification.note !== 'string' || !q.verification.note.trim()) {
      issues.push({ path: `${path}.verification`, message: 'Doğrulama kaydı geçersiz.' });
    }
  }
  if (q.source !== undefined) {
    if (!isRecord(q.source) || typeof q.source.title !== 'string' || !q.source.title.trim() || typeof q.source.publisher !== 'string' || !q.source.publisher.trim() || typeof q.source.note !== 'string' || !q.source.note.trim()) {
      issues.push({ path: `${path}.source`, message: 'Kaynak başlığı, yayıncı ve açıklama zorunlu.' });
    } else if (q.source.url !== undefined) {
      try {
        const url = new URL(String(q.source.url));
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error('scheme');
      } catch {
        issues.push({ path: `${path}.source.url`, message: 'Kaynak bağlantısı geçerli bir HTTP(S) URL olmalı.' });
      }
    }
  }
  if (q.reviewedAt !== undefined && (typeof q.reviewedAt !== 'string' || Number.isNaN(Date.parse(q.reviewedAt)))) {
    issues.push({ path: `${path}.reviewedAt`, message: 'İnceleme tarihi geçersiz.' });
  }
  return issues;
}

/** Student publication is deliberately fail-closed: editorial approval alone is not academic verification. */
export function isQuestionPublishable(question: Question): boolean {
  return question.reviewStatus === 'approved'
    && question.verification?.status === 'independently-verified'
    && Boolean(question.reviewedBy?.trim())
    && Boolean(question.reviewedAt && !Number.isNaN(Date.parse(question.reviewedAt)))
    && Boolean(question.source?.title.trim() && question.source.publisher.trim() && question.source.note.trim())
    && Boolean(question.source?.url && (question.source.url.startsWith('https://') || question.source.url.startsWith('http://')))
    && validateQuestionStructure(question).length === 0;
}

export interface BackupValidationResult {
  ok: boolean;
  state?: AppState;
  issues: IntegrityIssue[];
}

/** Validates and migrates legacy backups without trusting imported publication/review flags. */
export function validateAndMigrateBackup(input: unknown, current: AppState, reservedIds: Set<string> = new Set()): BackupValidationResult {
  const issues: IntegrityIssue[] = [];
  if (!isRecord(input)) return { ok: false, issues: [{ path: 'backup', message: 'Yedek dosyası JSON nesnesi olmalı.' }] };
  if (!isRecord(input.profile) || !isRecord(input.topicProgress)) {
    return { ok: false, issues: [{ path: 'backup', message: 'Profil ve konu ilerlemesi alanları zorunlu.' }] };
  }
  const arrays = ['customQuestions', 'completedTests', 'mockExams', 'errorBook', 'studyBlocks'] as const;
  for (const key of arrays) {
    if (input[key] !== undefined && !Array.isArray(input[key])) issues.push({ path: key, message: 'Alan dizi biçiminde olmalı.' });
  }
  if (issues.length) return { ok: false, issues };
  const customQuestions = (Array.isArray(input.customQuestions) ? input.customQuestions : []) as unknown[];
  const ids = new Set<string>();
  customQuestions.forEach((item, index) => {
    const itemIssues = validateQuestionStructure(item, `customQuestions[${index}]`);
    issues.push(...itemIssues);
    if (isRecord(item) && typeof item.id === 'string') {
      if (ids.has(item.id) || reservedIds.has(item.id)) issues.push({ path: `customQuestions[${index}].id`, message: `Soru kimliği yineleniyor veya yerleşik soru kimliğiyle çakışıyor: ${item.id}.` });
      ids.add(item.id);
    }
  });
  if (issues.length) return { ok: false, issues };
  const safeQuestions = customQuestions.map((item) => {
    const question = item as Question;
    return {
      ...question,
      reviewStatus: 'pending' as const,
      reviewedBy: undefined,
      reviewedAt: undefined,
      verification: {
        status: 'needs-review' as const,
        note: 'Yedekten içe aktarıldı. Kaynak, cevap ve açıklama yeniden bağımsız doğrulanmalıdır.',
      },
    };
  });
  const questionReviews = isRecord(input.questionReviews) ? input.questionReviews : {};
  const safeReviews = Object.fromEntries(Object.entries(questionReviews).filter(([id, status]) =>
    !ids.has(id) && typeof status === 'string' && REVIEW_STATUSES.has(status)
  )) as AppState['questionReviews'];
  const state: AppState = {
    ...current,
    ...input,
    profile: { ...current.profile, ...(input.profile as Partial<AppState['profile']>) },
    topicProgress: input.topicProgress as AppState['topicProgress'],
    topicNotes: isRecord(input.topicNotes) ? input.topicNotes as AppState['topicNotes'] : {},
    reviewProgress: isRecord(input.reviewProgress) ? input.reviewProgress as AppState['reviewProgress'] : {},
    customQuestions: safeQuestions,
    questionReviews: safeReviews,
    completedTests: Array.isArray(input.completedTests) ? input.completedTests as AppState['completedTests'] : [],
    mockExams: Array.isArray(input.mockExams) ? input.mockExams as AppState['mockExams'] : [],
    errorBook: Array.isArray(input.errorBook) ? input.errorBook as AppState['errorBook'] : [],
    studyBlocks: Array.isArray(input.studyBlocks) ? input.studyBlocks as AppState['studyBlocks'] : [],
  };
  return { ok: true, state, issues: [] };
}
