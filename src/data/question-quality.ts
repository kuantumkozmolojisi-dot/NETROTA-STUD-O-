import type { CompletedTest, Difficulty, ExamTrack, Question, SubjectId } from '../types';
import { shuffleArray } from './seed';
import { isQuestionPublishable } from './question-integrity';

const LEARNING_OUTCOMES_BY_TOPIC: Record<string, string[]> = {
  'tyt-tr-1': ['Sözcüğün gerçek, mecaz ve terim anlamını bağlamdan belirler.', 'Cümleler arasındaki neden, amaç ve koşul ilişkilerini ayırt eder.'],
  'tyt-tr-2': ['Paragrafın ana düşüncesini yardımcı düşüncelerden ayırır.', 'Paragrafın yapı ve düşünceyi geliştirme yollarını çözümler.'],
  'tyt-tr-3': ['Sözcüklerdeki ses olaylarını kök ve ek ilişkisiyle belirler.', 'Yazım ve noktalama kurallarını bağlama uygun uygular.'],
  'tyt-mat-1': ['Sayı kümeleri ve işlem özelliklerini problem durumlarında kullanır.', 'Basamak değeri ve bölünebilme kurallarını uygular.'],
  'tyt-mat-2': ['Sözel problem durumlarını denklem ve oran ilişkileriyle modeller.', 'Yüzde, hareket, iş ve karışım problemlerini çözer.'],
  'tyt-mat-3': ['Fonksiyonların tanım, görüntü, bileşke ve ters ilişkilerini yorumlar.', 'Polinomlarda kalan ve çarpan teoremlerini uygular.'],
  'tyt-fiz-1': ['Hareket grafiklerinden hız, ivme ve yer değiştirmeyi yorumlar.', 'Newton yasalarını net kuvvet ve serbest cisim diyagramlarıyla uygular.'],
  'tyt-fiz-2': ['Elektrik devrelerinde akım, gerilim, direnç ve gücü ilişkilendirir.', 'Ayna ve merceklerde görüntü özelliklerini ışınlarla açıklar.'],
  'tyt-kim-1': ['Atom numarası, kütle numarası ve izotop ilişkilerini çözümler.', 'Periyodik özelliklerin değişimini atom yapısıyla açıklar.'],
  'tyt-kim-2': ['Kimyasal bağ ve moleküller arası etkileşimleri sınıflandırır.', 'Mol, kütle ve tanecik sayısı arasında hesaplama yapar.'],
  'tyt-biy-1': ['Canlıların temel bileşiklerinin yapı ve görevlerini ilişkilendirir.', 'Hücre organelleri ve zar geçiş mekanizmalarını açıklar.'],
  'tyt-tar-1': ['İlk Türk devletlerinde yönetim ve toplum yapısını açıklar.', 'Millî Mücadele belgeleri ve inkılapları tarihsel bağlamda değerlendirir.'],
  'tyt-cog-1': ['Atmosfer, sıcaklık, basınç ve nem ilişkilerini yorumlar.', 'İzohips haritalarını ve Türkiye yer şekillerinin sonuçlarını çözümler.'],
  'ayt-mat-1': ['Türevi değişim hızı ve teğet eğimi olarak yorumlar.', 'Türev yardımıyla artma-azalma ve ekstremum problemlerini çözer.'],
  'ayt-mat-2': ['Logaritma tanım ve kurallarını üstel ilişkiyle uygular.', 'Aritmetik ve geometrik dizilerde terim ve toplam hesaplar.'],
  'ayt-edb-1': ['Divan şiirinin nazım biçimi, ölçü ve mazmun özelliklerini ayırt eder.', 'Tanzimat dönemlerini sanat anlayışı, sanatçı ve eserleriyle karşılaştırır.'],
  'ayt-edb-2': ['Servetifünun sanatçı ve eserlerini dönem özellikleriyle ilişkilendirir.', 'Fecriati topluluğunun sanat anlayışını ve temsilcilerini tanır.'],
  'ayt-edb-3': ['Millî Edebiyatın dil ve düşünce özelliklerini açıklar.', 'Cumhuriyet dönemi romanlarında tema, yazar ve eser ilişkisi kurar.'],
  'ayt-edb-4': ['İlk İslami Türkçe eserleri yazar, tür ve amaçlarıyla eşleştirir.', 'Geçiş dönemi eserlerinin kültürel ve edebî özelliklerini karşılaştırır.'],
  'lgs-mat-1': ['EBOB ve EKOK kavramlarını problem bağlamında kullanır.', 'Üslü ifadeler ve bilimsel gösterimle işlem yapar.'],
  'lgs-tr-1': ['Fiilimsileri tür ve cümledeki görevlerine göre sınıflandırır.', 'Cümlenin ögelerini yüklem merkezli çözümleme ile belirler.'],
  'lgs-ing-1': ['Davet etme, kabul ve nazikçe reddetme kalıplarını kullanır.', 'Tercih ve sıklık ifadelerini diyalog bağlamında yorumlar.'],
  'kpss-tar-1': ['Osmanlı merkez teşkilatı görevlilerinin sorumluluklarını ayırt eder.', 'Dirlik ve tımar sisteminin mali, askerî ve toplumsal işlevlerini açıklar.'],
  'kpss-cog-1': ['Türkiye’nin matematik ve özel konumunun sonuçlarını değerlendirir.', 'Türkiye’de ekonomik faaliyetlerin dağılışını doğal ve beşerî etkenlerle açıklar.'],
};

const TYT_WEIGHTS: Partial<Record<SubjectId, number>> = {
  turkce: 40, matematik: 40, tarih: 5, cografya: 5, fizik: 7, kimya: 7, biyoloji: 6,
};
// AYT is field-specific (SAY / EA / SÖZ). Because the current app does not
// collect a field selection, a mixed AYT test uses equal weights across its
// available subjects rather than pretending there is one universal AYT blueprint.
const MIN_CALIBRATION_ATTEMPTS = 20;

export function enrichQuestion(question: Question): Question {
  const hasSource = Boolean(question.source?.title && question.source?.note);
  return {
    ...question,
    topicTags: question.topicTags?.length ? question.topicTags : [question.topicLabel],
    learningOutcomes: question.learningOutcomes?.length
      ? question.learningOutcomes
      : LEARNING_OUTCOMES_BY_TOPIC[question.topicId ?? ''] ?? [question.topicLabel + ' konusundaki temel kavramları tanıma ve uygulama'],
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
    reviewStatus: question.reviewStatus ?? 'pending',
  };
}

export function getQuestionPerformance(questionId: string, tests: CompletedTest[]) {
  let attempts = 0;
  let correct = 0;
  for (const test of tests) {
    if (!test.questionIds.includes(questionId)) continue;
    const answer = test.answers[questionId];
    const correctIndex = test.correctAnswers?.[questionId];
    // Legacy results have no per-session answer key, so they cannot safely be scored
    // per item after the option order has been randomized.
    if (answer === undefined || correctIndex === undefined) continue;
    attempts += 1;
    if (answer === correctIndex) correct += 1;
  }
  return { attempts, correct, successRate: attempts ? correct / attempts : 0 };
}

export function getCalibratedDifficulty(question: Question, tests: CompletedTest[]): {
  difficulty: Difficulty;
  attempts: number;
  successRate: number | null;
  calibrated: boolean;
} {
  const performance = getQuestionPerformance(question.id, tests);
  if (performance.attempts < MIN_CALIBRATION_ATTEMPTS) {
    return { difficulty: question.difficulty, attempts: performance.attempts, successRate: null, calibrated: false };
  }
  const rate = performance.successRate;
  const difficulty: Difficulty = rate >= 0.82 ? 'Kolay' : rate <= 0.38 ? 'Zor' : 'Orta';
  return { difficulty, attempts: performance.attempts, successRate: rate, calibrated: true };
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
  const configured = track === 'YKS-TYT' ? TYT_WEIGHTS : {};
  const result = new Map<SubjectId, number>();
  for (const subject of available) result.set(subject, configured[subject] ?? 1);
  return result;
}

export function selectBlueprintBalancedQuestions(
  pool: Question[],
  count: number,
  tests: CompletedTest[] = [],
): Question[] {
  const publishablePool = pool.filter(isQuestionPublishable);
  if (count <= 0 || publishablePool.length === 0) return [];
  const track = publishablePool[0].track;
  const buckets = new Map<SubjectId, Question[]>();
  for (const question of publishablePool) {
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
      const priority = (p: ReturnType<typeof getQuestionPerformance>) =>
        p.attempts >= MIN_CALIBRATION_ATTEMPTS ? 1 - p.successRate : 0.5;
      const declared = (q: Question) => q.difficulty === 'Zor' ? 0 : q.difficulty === 'Orta' ? 1 : 2;
      return priority(pb) - priority(pa) || declared(a) - declared(b);
    });
    const quota = quotas.get(subject) ?? 0;
    // Spread a subject's quota across the topic atlas before repeating a topic.
    // No unsupported official per-topic percentages are fabricated: available topics
    // are covered round-robin, while subject quotas follow the exam blueprint weights.
    const topicBuckets = new Map<string, Question[]>();
    for (const question of performanceSorted) {
      const topicKey = question.topicId ?? question.topicLabel;
      const topicItems = topicBuckets.get(topicKey) ?? [];
      topicItems.push(question);
      topicBuckets.set(topicKey, topicItems);
    }
    const topicQueues = [...topicBuckets.values()];
    const subjectSelection: Question[] = [];
    while (subjectSelection.length < quota) {
      let progressed = false;
      for (const topicQueue of topicQueues) {
        const nextQuestion = topicQueue.shift();
        if (nextQuestion) {
          subjectSelection.push(nextQuestion);
          progressed = true;
          if (subjectSelection.length >= quota) break;
        }
      }
      if (!progressed) break;
    }
    const usedIds = new Set(subjectSelection.map((question) => question.id));
    selected.push(...subjectSelection);
    remaining.set(subject, performanceSorted.filter((question) => !usedIds.has(question.id)));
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
    // Shuffle source indices once so the option text, explanations and misconception
    // metadata always travel together after the answer position is randomized.
    const newOrder = shuffleArray(question.options.map((_, index) => index).filter((index) => index !== correctIndex));
    newOrder.splice(target, 0, correctIndex);
    positionCounts[target] += 1;

    return {
      ...question,
      options: newOrder.map((index) => question.options[index]),
      optionExplanations: question.optionExplanations
        ? newOrder.map((index) => question.optionExplanations?.[index] ?? '')
        : undefined,
      optionMisconceptions: question.optionMisconceptions
        ? newOrder.map((index) => question.optionMisconceptions?.[index] ?? '')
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
    .filter((question) => question.id !== source.id && isQuestionPublishable(question))
    .map((question) => {
      const tags = [...(question.topicTags ?? []), ...(question.learningOutcomes ?? [])].map((item) => item.toLocaleLowerCase('tr-TR'));
      const score = tags.filter((tag) => sourceTags.has(tag)).length;
      const sameTopic = question.topicId && source.topicId && question.topicId === source.topicId ? 2 : 0;
      const sameSubject = question.subject === source.subject ? 1 : 0;
      return { question, score: score + sameTopic + sameSubject };
    })
    // A shared subject alone is not enough to call an item similar.
    // Require at least a shared outcome/tag or an exact topic id.
    .filter((item) => item.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.question);
}
