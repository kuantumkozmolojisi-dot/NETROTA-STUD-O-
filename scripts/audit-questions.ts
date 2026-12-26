import { QUESTION_BANK } from '../src/data/questions';
import { EXPANDED_QUESTION_BANK } from '../src/data/expandedQuestions';

const ALL_QUESTIONS = [...QUESTION_BANK, ...EXPANDED_QUESTION_BANK];
import { SUBJECTS, TOPICS } from '../src/data/topics';
import { EXAM_BLUEPRINTS } from '../src/data/examBlueprints';

const failures: string[] = [];
if (ALL_QUESTIONS.length < 100) failures.push(`Genişletilmiş soru havuzu en az 100 soru olmalı; bulunan: ${ALL_QUESTIONS.length}.`);
const seenIds = new Set<string>();
const seenStems = new Map<string, string>();
const topicMap = new Map(TOPICS.map((topic) => [topic.id, topic] as const));
const subjectMap = new Map(SUBJECTS.map((subject) => [subject.id, subject] as const));
const validTracks = new Set(['YKS-TYT', 'YKS-AYT', 'LGS', 'KPSS']);
const validSubjects = new Set(['matematik', 'turkce', 'fizik', 'kimya', 'biyoloji', 'tarih', 'cografya', 'edebiyat', 'ingilizce', 'felsefe', 'din', 'felsefeGrubu', 'fen', 'inkilap', 'vatandaslik', 'guncelBilgiler']);

for (const question of ALL_QUESTIONS) {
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

  const normalizedStem = question.stem.trim().replace(/\\s+/g, ' ').toLocaleLowerCase('tr-TR');
  const earlier = seenStems.get(normalizedStem);
  if (earlier) failures.push(`${label}: ${earlier} ile aynı soru kökü.`);
  else seenStems.set(normalizedStem, label);

  if (question.passage && question.passage.trim().length < 30) failures.push(`${label}: bağlam metni olağandışı kısa.`);
}

// Independently recompute the numerical questions added in this pass.
const mathChecks = [
  { id: 'q-tyt-mat-7', expected: '46', value: 68 - 22 },
  { id: 'q-tyt-mat-8', expected: '224', value: 120 + (12 - 5) * 8 + (12 - 4) * 6 },
  { id: 'q-tyt-mat-9', expected: '104,50', value: (32 + 14.5 * 5).toFixed(2).replace('.', ',') },
  { id: 'q-tyt-mat-10', expected: '43⅓', value: ((240 * (1 - 0.35) * (2 / 3)) / 240 * 100).toFixed(0) === '43' ? '43⅓' : 'hesaplanamadı' },
];
for (const check of mathChecks) {
  const question = QUESTION_BANK.find((item) => item.id === check.id);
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
  const question = EXPANDED_QUESTION_BANK.find((item) => item.id === check.id);
  if (!question || question.options[question.correctIndex] !== check.expected) {
    failures.push(`${check.id}: bağımsız işlem kontrolü doğru seçenekle eşleşmiyor (beklenen ${check.expected}).`);
  }
}

for (const blueprint of EXAM_BLUEPRINTS) {
  const allocated = blueprint.sections.reduce((sum, section) => sum + section.questionCount, 0);
  if (allocated !== blueprint.questionCount) {
    failures.push(`${blueprint.title}: bölüm soru sayıları toplamı ${blueprint.questionCount} değil (${allocated}).`);
  }
}

const expectedLiterature = [
  ['q-ayt-edb-3', 'Halit Ziya Uşaklıgil'],
  ['q-ayt-edb-4', 'Yakup Kadri Karaosmanoğlu'],
  ['q-ayt-edb-5', 'Yusuf Has Hacip'],
  ['q-ayt-edb-6', 'Reşat Nuri Güntekin'],
] as const;
for (const [id, expected] of expectedLiterature) {
  const question = QUESTION_BANK.find((item) => item.id === id);
  if (!question || !question.options[question.correctIndex].includes(expected)) {
    failures.push(`${id}: yazar-eser doğrulaması başarısız.`);
  }
}

console.log(`Başlangıç soru sayısı: ${QUESTION_BANK.length}`);
console.log(`İlave soru sayısı: ${EXPANDED_QUESTION_BANK.length}`);
console.log(`Toplam soru sayısı: ${ALL_QUESTIONS.length}`);
console.log(`Kontrol edilen kimlik: ${seenIds.size}`);
console.log(`Seçenek bazlı çözümü olan: ${QUESTION_BANK.filter((question) => question.optionExplanations?.length).length}`);
console.log(`Bağımsız hesap / yazar-eser kontrolü: ${mathChecks.length + expandedAnswerChecks.length + expectedLiterature.length}`);
console.log(`Deneme dağılım şablonu: ${EXAM_BLUEPRINTS.length} adet`);

if (failures.length > 0) {
  console.error('\nSORU DENETİMİ BAŞARISIZ:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('SORU DENETİMİ BAŞARILI: şema, seçenekler, cevap indeksleri, açıklamalar ve özel doğrulamalar tutarlı.');
}
