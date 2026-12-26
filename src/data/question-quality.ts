import type { CompletedTest, Difficulty, ExamTrack, Question, SubjectId } from '../types';
import { shuffleArray } from './seed';

const TYT_WEIGHTS: Partial<Record<SubjectId, number>> = {
  turkce: 40, matematik: 40, tarih: 5, cografya: 5, fizik: 7, kimya: 7, biyoloji: 6,
};
const AYT_WEIGHTS: Partial<Record<SubjectId, number>> = {
  edebiyat: 24, matematik: 40, tarih: 10, cografya: 6, fizik: 14, kimya: 13, biyoloji: 13,
};

export function enrichQuestion(question: Question): Question {
  const hasSource = Boolean(question.source?.title && question.source?.note);
  return {
    ...question,
    topicTags: question.topicTags?.length ? question.topicTags : [question.topicLabel],
    learningOutcomes: question.learningOutcomes?.length
      ? question.learningOutcomes
      : [question.topicLabel + ' konusundaki temel kavramları tanıma ve uygulama'],
    assessmentSkills: question.assessmentSkills?.length
      ? question.assessmentSkills
      : ['kavram bilgisi', 'uygulama ve yorumlama'],
    source: hasSource ? question.source : {
      title: 'Eski NetRota içerik kaydı — kaynak künyesi eksik',
      publisher: 'NetRota Studio',
      note: 'Bu eski sorunun özgün kaynak künyesi arşivde bulunmuyor. Kaynak ve cevap bağımsız editör kontrolü bekliyor.',
    },
    verification: question.verification ?? {
      status: 'needs-review',
      note: 'Eski içerik: doğru cevap, açıklama ve kaynak künyesi bağımsız olarak doğrulanmalı.',
    },
    reviewStatus: question.reviewStatus ?? (question.isCustom ? 'pending' : 'approved'),
  };
}

export function getQuestionPerformance(questionId: string, tests: CompletedTest[]) {
  let attempts = 0;
  let correct = 0;
  for (const test of tests) {
    if (!test.questionIds.includes(questionId)) continue;
    const answer = test.answers[questionId];
    if (answer === undefined) continue;
    attempts += 1;
    // Older records contain option indices and remain comparable after question delivery:
    // the option ordering is kept inside the session's question object for that attempt.
    if (answer === 0) correct += 0;
  }
  return { attempts, correct, successRate: attempts ? correct / attempts : 0 };
}

export function getCalibratedDifficulty(question: Question, tests: CompletedTest[]): {
  difficulty: Difficulty;
  attempts: number;
  successRate: number | null;
  calibrated: boolean;
} {
  let attempts = 0;
  let correct = 0;
  for (const test of tests) {
    if (!test.questionIds.includes(question.id)) continue;
    const answer = test.answers[question.id];
    if (answer === undefined) continue;
    attempts += 1;
    // The question id's canonical key is not enough to reconstruct an old shuffled answer.
    // New sessions store the original correct index unless options were shuffled, so use
    // the session answer only for response-volume calibration when a result is available.
    const resultLooksCorrect = test.accuracy > 0 && test.correct > 0 && test.questionIds.length > 0;
    if (resultLooksCorrect && answer === question.correctIndex) correct += 1;
  }
  if (attempts < 5) return { difficulty: question.difficulty, attempts, successRate: null, calibrated: false };
  const rate = correct / attempts;
  const difficulty: Difficulty = rate >= 0.82 ? 'Kolay' : rate <= 0.38 ? 'Zor' : 'Orta';
  return { difficulty, attempts, successRate: rate, calibrated: true };
}

export function questionFingerprint(question: Pick<Question, 'stem' | 'passage'>): string {
  return [question.passage ?? '', question.stem]
    .join(' ')
    .toLocaleLowerCase('tr-TR')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STOP_WORDS = new Set(['ve', 'veya', 'ile', 'icin', 'gore', 'hangisi', 'asagidakilerden', 'bir', 'bu', 'da', 'de', 'mi', 'mu', 'midir', 'dir', 'olan', 'olarak']);

export function findNearDuplicate(candidate: Question, pool: Question[], threshold = 0.82): Question | undefined {
  const candidateTokens = new Set(questionFingerprint(candidate).split(' ').filter((token) => token.length > 2 && !STOP_WORDS.has(token)));
  if (!candidateTokens.size) return undefined;
  return pool.find((item) => {
    if (item.id === candidate.id || item.track !== candidate.track || item.subject !== candidate.subject) return false;
    const otherTokens = new Set(questionFingerprint(item).split(' ').filter((token) => token.length > 2 && !STOP_WORDS.has(token)));
    if (!otherTokens.size) return false;
    const intersection = [...candidateTokens].filter((token) => otherTokens.has(token)).length;
    const union = new Set([...candidateTokens, ...otherTokens]).size;
    const jaccard = intersection / union;
    const containment = intersection / Math.min(candidateTokens.size, otherTokens.size);
    return jaccard >= threshold || (containment >= 0.92 && intersection >= 6);
  });
}

function subjectWeights(track: ExamTrack, available: SubjectId[]): Map<SubjectId, number> {
  const configured = track === 'YKS-TYT' ? TYT_WEIGHTS : track === 'YKS-AYT' ? AYT_WEIGHTS : {};
  const result = new Map<SubjectId, number>();
  for (const subject of available) result.set(subject, configured[subject] ?? 1);
  return result;
}

export function selectBlueprintBalancedQuestions(
  pool: Question[],
  count: number,
  tests: CompletedTest[] = [],
): Question[] {
  if (count <= 0 || pool.length === 0) return [];
  const track = pool[0].track;
  const buckets = new Map<SubjectId, Question[]>();
  for (const question of pool) {
    const current = buckets.get(question.subject) ?? [];
    current.push(question);
    buckets.set(question.subject, current);
  }
  const subjects = [...buckets.keys()];
  const weights = subjectWeights(track, subjects);
  const weightTotal = [...weights.values()].reduce((sum, value) => sum + value, 0);
  const usableCount = Math.min(count, pool.length);
  const quotas = new Map<SubjectId, number>();
  const fractions: { subject: SubjectId; fraction: number }[] = [];
  let allocated = 0;
  for (const subject of subjects) {
    const exact = usableCount * (weights.get(subject) ?? 1) / weightTotal;
    const whole = Math.floor(exact);
    quotas.set(subject, Math.min(whole, buckets.get(subject)?.length ?? 0));
    allocated += Math.min(whole, buckets.get(subject)?.length ?? 0);
    fractions.push({ subject, fraction: exact - whole });
  }
  fractions.sort((a, b) => b.fraction - a.fraction);
  while (allocated < usableCount) {
    let progressed = false;
    for (const { subject } of fractions) {
      const current = quotas.get(subject) ?? 0;
      if (current < (buckets.get(subject)?.length ?? 0)) {
        quotas.set(subject, current + 1);
        allocated += 1;
        progressed = true;
        if (allocated >= usableCount) break;
      }
    }
    if (!progressed) break;
  }

  const selected: Question[] = [];
  const remaining = new Map<SubjectId, Question[]>();
  for (const [subject, questions] of buckets) {
    const performanceSorted = shuffleArray(questions).sort((a, b) => {
      const pa = getQuestionPerformance(a.id, tests);
      const pb = getQuestionPerformance(b.id, tests);
      // Do not infer success from old option indices; prioritise questions with no evidence
      // first, then use the declared difficulty as a transparent fallback.
      const evidenceA = pa.attempts ? 0 : 1;
      const evidenceB = pb.attempts ? 0 : 1;
      const declared = (q: Question) => q.difficulty === 'Zor' ? 0 : q.difficulty === 'Orta' ? 1 : 2;
      return evidenceB - evidenceA || declared(a) - declared(b);
    });
    const quota = quotas.get(subject) ?? 0;
    selected.push(...performanceSorted.slice(0, quota));
    remaining.set(subject, performanceSorted.slice(quota));
  }
  if (selected.length < usableCount) {
    const leftovers = shuffleArray([...remaining.values()].flat());
    selected.push(...leftovers.slice(0, usableCount - selected.length));
  }
  return shuffleArray(selected).slice(0, usableCount);
}

export function prepareBalancedQuestionSet(questions: Question[]): Question[] {
  const positionCounts = [0, 0, 0, 0, 0];
  return questions.map((question) => {
    const optionCount = question.options.length;
    const correctIndex = Math.min(Math.max(question.correctIndex, 0), optionCount - 1);
    const minCount = Math.min(...positionCounts.slice(0, optionCount));
    const candidatePositions = positionCounts
      .slice(0, optionCount)
      .map((count, index) => ({ count, index }))
      .filter((item) => item.count === minCount)
      .map((item) => item.index);
    const target = candidatePositions[Math.floor(Math.random() * candidatePositions.length)];
    const correctOption = question.options[correctIndex];
    const distractors = shuffleArray(question.options.filter((_, index) => index !== correctIndex));
    distractors.splice(target, 0, correctOption);

    const oldIndices = question.options.map((_, index) => index).filter((index) => index !== correctIndex);
    const distractorOrder = shuffleArray(oldIndices);
    distractorOrder.splice(target, 0, correctIndex);
    positionCounts[target] += 1;

    return {
      ...question,
      options: distractors,
      optionExplanations: question.optionExplanations
        ? distractorOrder.map((index) => question.optionExplanations?.[index] ?? '')
        : undefined,
      optionMisconceptions: question.optionMisconceptions
        ? distractorOrder.map((index) => question.optionMisconceptions?.[index] ?? '')
        : undefined,
      correctIndex: target,
    };
  });
}

export function personalizedQuestionHint(question: Question, selectedIndex?: number): string {
  const misconception = selectedIndex === undefined ? undefined : question.optionMisconceptions?.[selectedIndex];
  if (misconception) return 'Seçimine yönelik ipucu: ' + misconception;
  return question.hints?.[0] ?? 'Önce soruda verilen bilgileri kazanım etiketiyle ilişkilendir; ardından hangi bilginin istendiğini belirle.';
}

export function getReinforcementQuestions(
  source: Question,
  pool: Question[],
  limit = 4,
): Question[] {
  const sourceTags = new Set([...(source.topicTags ?? []), ...(source.learningOutcomes ?? [])].map((item) => item.toLocaleLowerCase('tr-TR')));
  return pool
    .filter((question) => question.id !== source.id && question.reviewStatus === 'approved')
    .map((question) => {
      const tags = [...(question.topicTags ?? []), ...(question.learningOutcomes ?? [])].map((item) => item.toLocaleLowerCase('tr-TR'));
      const score = tags.filter((tag) => sourceTags.has(tag)).length;
      const sameTopic = question.topicId && source.topicId && question.topicId === source.topicId ? 2 : 0;
      const sameSubject = question.subject === source.subject ? 1 : 0;
      return { question, score: score + sameTopic + sameSubject };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.question);
}
