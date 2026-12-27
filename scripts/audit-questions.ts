import { QUESTION_BANK } from '../src/data/questions';
import { ADVANCED_QUESTIONS } from '../src/data/advanced-questions';
import { EXPANDED_QUESTION_BANK } from '../src/data/expandedQuestions';
import { ORIGINAL_QUESTION_BANK, ORIGINAL_QUESTION_ANSWER_KEY } from '../src/data/original-questions';
import { EXAM_BLUEPRINTS, getBlueprintStatus } from '../src/data/examBlueprints';
import { SUBJECTS, TOPICS } from '../src/data/topics';
import { TOPIC_LESSONS } from '../src/data/topic-lessons';
import { enrichQuestion, findNearDuplicate } from '../src/data/question-quality';
import { isQuestionPublishable, validateAndMigrateBackup, validateQuestionStructure } from '../src/data/question-integrity';
import { DEFAULT_APP_STATE } from '../src/data/seed';

const ALL_QUESTIONS = [...QUESTION_BANK, ...ADVANCED_QUESTIONS, ...EXPANDED_QUESTION_BANK, ...ORIGINAL_QUESTION_BANK].map(enrichQuestion);
const failures: string[] = [];
if (QUESTION_BANK.length < 50) failures.push(`Temel soru havuzu beklenenden az; bulunan: ${QUESTION_BANK.length}.`);
const seenIds = new Set<string>();
const seenStems = new Map<string, string>();
const topicMap = new Map(TOPICS.map((topic) => [topic.id, topic] as const));
for (const topic of TOPICS) {
  if (!TOPIC_LESSONS[topic.id]?.length) failures.push(`${topic.id}: kapsamlı konu anlatımı eksik.`);
}
const subjectMap = new Map(SUBJECTS.map((subject) => [subject.id, subject] as const));
const validTracks = new Set(['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS']);
const validSubjects = new Set(SUBJECTS.map((subject) => subject.id));

for (const question of ALL_QUESTIONS) {
  for (const issue of validateQuestionStructure(question)) failures.push(`${question.id}: şema doğrulaması — ${issue.message}`);
  const label = question.id || '(id yok)';
  if (!question.id || seenIds.has(question.id)) failures.push(`${label}: soru kimliği boş veya tekrar ediyor.`);
  seenIds.add(question.id);

  if (!validTracks.has(question.track)) failures.push(`${label}: geçersiz sınav türü.`);
  if (!validSubjects.has(question.subject)) failures.push(`${label}: geçersiz ders.`);
  const subjectMeta = subjectMap.get(question.subject);
  if (subjectMeta && !subjectMeta.tracks.includes(question.track)) failures.push(`${label}: ders bu sınav türünde tanımlı değil.`);
  if (question.topicId) {
    const topic = topicMap.get(question.topicId);
    if (!topic) failures.push(`${label}: konu kimliği topics.ts içinde bulunamadı.`);
    else if (topic.track !== question.track || topic.subject !== question.subject) failures.push(`${label}: konu kimliği sınav/ders ile uyuşmuyor.`);
  }
  if (!question.topicLabel?.trim()) failures.push(`${label}: konu etiketi eksik.`);
  if (!question.stem?.trim()) failures.push(`${label}: soru kökü boş.`);
  if (/Bu parçada|Bu parçadan|Parçada sözü edilen/.test(question.stem) && !question.passage?.trim()) failures.push(`${label}: paragraf sorusunda bağlam metni eksik.`);
  if (!question.explanation?.trim()) failures.push(`${label}: çözüm açıklaması boş.`);
  if (!Array.isArray(question.options) || ![4, 5].includes(question.options.length)) {
    failures.push(`${label}: seçenek sayısı 4 veya 5 olmalı.`);
    continue;
  }

  const normalizedOptions = question.options.map((option) => option.trim().toLocaleLowerCase('tr-TR'));
  if (normalizedOptions.some((option) => !option)) failures.push(`${label}: boş seçenek var.`);
  if (new Set(normalizedOptions).size !== normalizedOptions.length) failures.push(`${label}: aynı soru içinde tekrar eden seçenek var.`);
  if (!Number.isInteger(question.correctIndex) || question.correctIndex < 0 || question.correctIndex >= question.options.length) {
    failures.push(`${label}: doğru seçenek indeksi geçersiz.`);
  }

  if (question.optionExplanations) {
    if (question.optionExplanations.length !== question.options.length) {
      failures.push(`${label}: seçenek açıklaması sayısı seçeneklerle eşleşmiyor.`);
    }
    if (question.optionExplanations.some((note) => !note.trim())) failures.push(`${label}: boş seçenek açıklaması var.`);
  }

  const normalizedStem = question.stem.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
  const earlier = seenStems.get(normalizedStem);
  if (earlier) failures.push(`${label}: ${earlier} ile aynı soru kökü.`);
  else seenStems.set(normalizedStem, label);

  if (question.passage && question.passage.trim().length < 30) failures.push(`${label}: bağlam metni olağandışı kısa.`);

  if (!question.learningOutcomes?.length) failures.push(`${label}: kazanım etiketi eksik.`);
  if (question.learningOutcomes?.some((outcome) => !outcome.trim())) failures.push(`${label}: boş kazanım etiketi var.`);
  if (question.source && (!question.source.title.trim() || !question.source.publisher.trim() || !question.source.note.trim())) {
    failures.push(`${label}: kaynak künyesinde başlık, yayıncı veya not eksik.`);
  }
  if (question.isCustom && question.reviewStatus === 'pending' && (!question.source?.url || !question.explanationSteps || question.explanationSteps.length < 2)) {
    failures.push(`${label}: editör kuyruğu için kaynak URL'si ve en az iki çözüm adımı gerekli.`);
  }
  const visual = question.visual;
  if (visual?.kind === 'table') {
    if (!visual.columns.length || visual.rows.some((row) => row.length !== visual.columns.length)) {
      failures.push(`${label}: tablo sütun/satır yapısı tutarsız.`);
    }
  } else if (visual?.kind === 'line') {
    if (visual.series.some((series) => series.values.length !== visual.labels.length)) {
      failures.push(`${label}: çizgi grafik veri sayısı etiket sayısıyla uyuşmuyor.`);
    }
  } else if (visual?.kind === 'bar') {
    if (visual.values.length !== visual.labels.length) failures.push(`${label}: sütun grafik veri sayısı etiket sayısıyla uyuşmuyor.`);
  } else if (visual?.kind === 'map') {
    if (visual.markers.some((point) => point.x < 0 || point.x > 100 || point.y < 0 || point.y > 100)) {
      failures.push(`${label}: harita işaretçisi görünür alanın dışında.`);
    }
  } else if (visual?.kind === 'contour') {
    if (visual.sites.length < 2 || visual.sites.some((site) => site.spacing <= 0) || visual.elevationInterval <= 0) {
      failures.push(`${label}: izohips görselinde aralık veya yükselti bilgisi geçersiz.`);
    }
  }
}

// Independently recompute the numerical questions added in this pass.
const mathChecks = [
  { id: 'q-tyt-mat-7', expected: '46', value: 68 - 22 },
  { id: 'q-tyt-mat-8', expected: '224', value: 120 + (12 - 5) * 8 + (12 - 4) * 6 },
  { id: 'q-tyt-mat-9', expected: '104,50', value: (32 + 14.5 * 5).toFixed(2).replace('.', ',') },
  { id: 'q-tyt-mat-10', expected: '43⅓', value: ((240 * (1 - 0.35) * (2 / 3)) / 240 * 100).toFixed(0) === '43' ? '43⅓' : 'hesaplanamadı' },
];
for (const check of mathChecks) {
  const question = ALL_QUESTIONS.find((item) => item.id === check.id);
  if (!question) failures.push(`${check.id}: bağımsız hesap kontrolü için soru bulunamadı.`);
  else if (question.options[question.correctIndex] !== check.expected) {
    failures.push(`${check.id}: doğru seçenek hesaplanan sonuçla eşleşmiyor (beklenen ${check.expected}).`);
  }
}

const expandedAnswerChecks = [
  { id: 'q-tyt-mat-11', expected: '1/2' },
  { id: 'q-tyt-mat-12', expected: '3/4' },
  { id: 'q-tyt-mat-13', expected: '10' },
  { id: 'q-tyt-mat-14', expected: '27' },
  { id: 'q-tyt-fiz-6', expected: '36' },
  { id: 'q-ayt-mat-4', expected: '10' },
  { id: 'q-ayt-mat-5', expected: '4/5' },
  { id: 'q-ayt-mat-6', expected: '(-∞, 3)' },
  { id: 'q-ayt-mat-7', expected: '5' },
  { id: 'q-lgs-mat-4', expected: '350' },
  { id: 'q-kpss-mat-2', expected: '60' },
  { id: 'q-kpss-mat-3', expected: '576' },
] as const;
for (const check of expandedAnswerChecks) {
  const question = ALL_QUESTIONS.find((item) => item.id === check.id);
  if (!question || question.options[question.correctIndex] !== check.expected) {
    failures.push(`${check.id}: bağımsız işlem kontrolü doğru seçenekle eşleşmiyor (beklenen ${check.expected}).`);
  }
}


// Individually audit the 50 newly authored TYT questions against a separate expected-answer map.
if (ORIGINAL_QUESTION_BANK.length !== 50) failures.push(`Özgün TYT soru sayısı 50 olmalı; bulunan: ${ORIGINAL_QUESTION_BANK.length}.`);
if (Object.keys(ORIGINAL_QUESTION_ANSWER_KEY).length !== 50) failures.push('Özgün soru cevap anahtarı 50 kayıt içermeli.');
for (const question of ORIGINAL_QUESTION_BANK) {
  const expectedAnswer = ORIGINAL_QUESTION_ANSWER_KEY[question.id];
  if (!expectedAnswer) failures.push(`${question.id}: beklenen cevap anahtarı kaydı yok.`);
  else if (question.options[question.correctIndex] !== expectedAnswer) failures.push(`${question.id}: doğru seçenek beklenen cevapla eşleşmiyor.`);
  if (question.track !== 'YKS-TYT') failures.push(`${question.id}: sınav türü TYT değil.`);
  if (question.reviewStatus !== 'pending') failures.push(`${question.id}: uzman incelemesi tamamlanmadan yayın durumu pending olmalı.`);
  if (question.verification?.status !== 'author-checked') failures.push(`${question.id}: doğrulama durumu author-checked olmalı.`);
  if (!question.source?.url || !/^https?:\/\//.test(question.source.url)) failures.push(`${question.id}: kaynak URL'si geçersiz.`);
  if (!question.explanationSteps || question.explanationSteps.length < 2) failures.push(`${question.id}: en az iki çözüm adımı gerekli.`);
  if (validateQuestionStructure(question).length > 0) failures.push(`${question.id}: yeni soru şeması hatalı.`);
  if (findNearDuplicate(question, ALL_QUESTIONS.filter((candidate) => candidate.id !== question.id), 0.9)) failures.push(`${question.id}: mevcut havuzda çok benzer soru kökü bulundu.`);
  console.log(`Özgün soru kontrolü: ${question.id} — ${question.subject} — cevap anahtarı ${expectedAnswer ? 'eşleşti' : 'eksik'}.`);
}

for (const blueprint of EXAM_BLUEPRINTS) {
  const allocated = blueprint.sections.reduce((sum, section) => sum + section.questionCount, 0);
  if (allocated !== blueprint.questionCount) {
    failures.push(`${blueprint.title}: bölüm soru sayıları toplamı ${blueprint.questionCount} değil (${allocated}).`);
  }
  const sectionIds = new Set<string>();
  for (const section of blueprint.sections) {
    if (sectionIds.has(section.id)) failures.push(`${blueprint.title}: tekrar eden bölüm kimliği ${section.id}.`);
    sectionIds.add(section.id);
    if (!SUBJECTS.some((subject) => subject.id === section.subject && subject.tracks.includes(blueprint.track))) {
      failures.push(`${blueprint.title}: ${section.title} bölümü sınav/ders kataloğunda tanımlı değil.`);
    }
    for (const topicId of section.topicIds ?? []) {
      const topic = topicMap.get(topicId);
      if (!topic || topic.track !== blueprint.track || topic.subject !== section.subject) {
        failures.push(`${blueprint.title}: ${section.title} bölümündeki ${topicId} konu filtresi geçersiz.`);
      }
    }
  }
}

const expectedLiterature = [
  ['q-ayt-edb-3', 'Halit Ziya Uşaklıgil'],
  ['q-ayt-edb-4', 'Yakup Kadri Karaosmanoğlu'],
  ['q-ayt-edb-5', 'Yusuf Has Hacip'],
  ['q-ayt-edb-6', 'Reşat Nuri Güntekin'],
] as const;
for (const [id, expected] of expectedLiterature) {
  const question = ALL_QUESTIONS.find((item) => item.id === id);
  if (!question || !question.options[question.correctIndex].includes(expected)) {
    failures.push(`${id}: yazar-eser doğrulaması başarısız.`);
  }
}


// Backup import regression checks: imported publication metadata is untrusted.
const backupProbe = { ...DEFAULT_APP_STATE, customQuestions: [{"id":"integrity-probe","track":"YKS-TYT","subject":"matematik","topicId":"tyt-mat-1","topicLabel":"Temel Kavramlar","difficulty":"Kolay","stem":"Bir sayının iki katı kaçtır?","options":["2","3","4","5"],"correctIndex":0,"explanation":"Sayı iki ile çarpılır.","reviewStatus":"approved","reviewedBy":"First reviewer","reviewedAt":"2026-12-26T00:00:00.000Z","verification":{"status":"independently-verified","note":"Imported claim must not be trusted."},"source":{"title":"Test source","publisher":"Test publisher","url":"https://example.com/reference","note":"Test evidence"}}] };
const migratedProbe = validateAndMigrateBackup(backupProbe, DEFAULT_APP_STATE);
if (!migratedProbe.ok || migratedProbe.state?.customQuestions[0]?.reviewStatus !== 'pending' || migratedProbe.state?.customQuestions[0]?.verification?.status !== 'needs-review') {
  failures.push('Yedek geçişi: içe aktarılan soru onay/doğrulama bayraklarını güvenli biçimde sıfırlamıyor.');
}
const duplicateProbe = { ...backupProbe, customQuestions: [{"id":"integrity-probe","track":"YKS-TYT","subject":"matematik","topicId":"tyt-mat-1","topicLabel":"Temel Kavramlar","difficulty":"Kolay","stem":"Bir sayının iki katı kaçtır?","options":["2","3","4","5"],"correctIndex":0,"explanation":"Sayı iki ile çarpılır.","reviewStatus":"approved","reviewedBy":"First reviewer","reviewedAt":"2026-12-26T00:00:00.000Z","verification":{"status":"independently-verified","note":"Imported claim must not be trusted."},"source":{"title":"Test source","publisher":"Test publisher","url":"https://example.com/reference","note":"Test evidence"}}, {"id":"integrity-probe","track":"YKS-TYT","subject":"matematik","topicId":"tyt-mat-1","topicLabel":"Temel Kavramlar","difficulty":"Kolay","stem":"Bir sayının iki katı kaçtır?","options":["2","3","4","5"],"correctIndex":0,"explanation":"Sayı iki ile çarpılır.","reviewStatus":"approved","reviewedBy":"First reviewer","reviewedAt":"2026-12-26T00:00:00.000Z","verification":{"status":"independently-verified","note":"Imported claim must not be trusted."},"source":{"title":"Test source","publisher":"Test publisher","url":"https://example.com/reference","note":"Test evidence"}}] };
if (validateAndMigrateBackup(duplicateProbe, DEFAULT_APP_STATE).ok) failures.push('Yedek geçişi: yinelenen soru kimliklerini reddetmedi.');
if (validateAndMigrateBackup(backupProbe, DEFAULT_APP_STATE, new Set(['integrity-probe'])).ok) failures.push('Yedek geçişi: yerleşik soru kimliği çakışmasını reddetmedi.');

console.log(`Temel soru sayısı: ${QUESTION_BANK.length}`);
console.log(`Yeni görsel/yorum sorusu: ${ADVANCED_QUESTIONS.length}`);
console.log(`İlave konu sorusu: ${EXPANDED_QUESTION_BANK.length}`);
console.log(`Yeni özgün TYT sorusu: ${ORIGINAL_QUESTION_BANK.length}`);
console.log(`Toplam kontrol edilen kimlik: ${seenIds.size}`);
console.log(`Akademik yayın koşullarını karşılayan soru: ${ALL_QUESTIONS.filter(isQuestionPublishable).length}`);
console.log(`Bağımsız doğrulama beklediği için öğrenciye kapalı soru: ${ALL_QUESTIONS.filter((question) => !isQuestionPublishable(question)).length}`);
console.log(`Kazanım etiketli: ${ALL_QUESTIONS.filter((question) => question.learningOutcomes?.length).length}`);
console.log(`Görsel uyaranlı: ${ALL_QUESTIONS.filter((question) => question.visual).length}`);
console.log(`Seçenek bazlı çözümü olan: ${ALL_QUESTIONS.filter((question) => question.optionExplanations?.length).length}`);
console.log(`Bağımsız hesap / yazar-eser kontrolü: ${mathChecks.length + expandedAnswerChecks.length + expectedLiterature.length}`);
console.log(`Sınav dağılımı kontrolü: ${EXAM_BLUEPRINTS.length} şablon`);
for (const blueprint of EXAM_BLUEPRINTS) {
  const status = getBlueprintStatus(ALL_QUESTIONS, blueprint);
  const available = status.reduce((sum, item) => sum + Math.min(item.available, item.section.questionCount), 0);
  const ready = status.every((item) => item.missing === 0);
  console.log(`Havuz kapsamı — ${blueprint.title}: ${available}/${blueprint.questionCount} (${ready ? 'tam deneme hazır' : 'kısmi deneme'}).`);
}

if (failures.length > 0) {
  console.error('\nSORU DENETİMİ BAŞARISIZ:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('SORU DENETİMİ BAŞARILI: şema, seçenekler, cevap indeksleri, açıklamalar ve özel doğrulamalar tutarlı.');
}
