import { AYT_HUMANITIES_QUESTIONS } from '../src/data/ayt-humanities-questions';
import { TOPICS } from '../src/data/topics';
import { validateQuestionStructure } from '../src/data/question-integrity';

const expectedAnswers: Record<string, string> = {
  'q-ayt-edb-nr-01': 'Yusuf Has Hacip',
  'q-ayt-edb-nr-02': 'Mesnevi biçiminde yazılmış, iyi yönetim ve mutluluk konusunda öğütler veren bir eserdir.',
  'q-ayt-edb-nr-03': 'Araplara Türkçeyi ve Türk boylarının dil malzemesini tanıtmak',
  'q-ayt-edb-nr-04': 'Edip Ahmet Yükneki',
  'q-ayt-edb-nr-05': 'Ahmet Yesevi',
  'q-ayt-edb-nr-06': 'aa / ba / ca / da',
  'q-ayt-edb-nr-07': 'Methiye',
  'q-ayt-edb-nr-08': 'Her beytin kendi içinde kafiyelenebilmesi',
  'q-ayt-edb-nr-09': 'Toplumu eğitme ve sosyal sorunları gündeme getirme amacı öne çıkar.',
  'q-ayt-edb-nr-10': 'Sanat için sanat eğilimi ve daha ağır, süslü bir anlatım',
  'q-ayt-edb-nr-11': 'Şinasi',
  'q-ayt-edb-nr-12': 'Şinasi ve Âgâh Efendi’nin birlikte çıkardığı ilk özel Türkçe gazetedir.',
  'q-ayt-edb-nr-13': 'Cezmi',
  'q-ayt-edb-nr-14': 'Recaizade Mahmut Ekrem',
  'q-ayt-edb-nr-15': '1891-1944',
  'q-ayt-edb-nr-16': 'Halit Ziya Uşaklıgil',
  'q-ayt-edb-nr-17': 'Sanat şahsî ve muhteremdir',
  'q-ayt-edb-nr-18': 'Ahmed Hâşim',
  'q-ayt-edb-nr-19': 'Genç Kalemler',
  'q-ayt-edb-nr-20': 'Konuşma diline yaklaşan sade Türkçeyi ve anlaşılır anlatımı benimsemek',
  'q-ayt-edb-nr-21': 'Yakup Kadri Karaosmanoğlu',
  'q-ayt-edb-nr-22': 'Reşat Nuri Güntekin',
  'q-ayt-edb-nr-23': 'Halide Edip Adıvar',
  'q-ayt-edb-nr-24': 'Orhan Veli, Melih Cevdet Anday, Oktay Rifat',
  'q-ayt-edb-nr-25': 'İmgeyi, çağrışımı ve alışılmamış bağdaştırmaları öne çıkarması',
  'q-ayt-tar-nr-01': 'Can, mal ve namus güvenliği',
  'q-ayt-tar-nr-02': 'Gayrimüslim tebaanın hukukî statüsünde Müslümanlarla eşitliği güçlendirmek',
  'q-ayt-tar-nr-03': '1876',
  'q-ayt-tar-nr-04': 'Meclis-i Mebusanın yeniden açılması ve anayasal yönetimin tekrar işlerlik kazanması',
  'q-ayt-tar-nr-05': 'Doğu Trakya dışında Avrupa’daki toprakların büyük bölümü kaybedilmiştir.',
  'q-ayt-tar-nr-06': 'Merkezî Devletler',
  'q-ayt-tar-nr-07': 'Güvenliklerini tehdit eden bir durum ortaya çıktığında stratejik gördükleri yerleri işgal etme',
  'q-ayt-tar-nr-08': 'Milletin bağımsızlığını yine milletin azim ve kararının kurtaracağı',
  'q-ayt-tar-nr-09': 'Vatanın bir bütün olduğu ve parçalanamayacağı ilkesini benimsemesi',
  'q-ayt-tar-nr-10': 'Bütün millî cemiyetleri Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti adı altında birleştirmesi',
  'q-ayt-tar-nr-11': 'Son Osmanlı Meclis-i Mebusanı',
  'q-ayt-tar-nr-12': '23 Nisan 1920',
  'q-ayt-tar-nr-13': '13 Ekim 1923',
  'q-ayt-tar-nr-14': 'Gazi unvanı ve mareşal rütbesi',
  'q-ayt-tar-nr-15': '26 Ağustos 1922',
  'q-ayt-tar-nr-16': 'Silahlı çatışmaları sona erdirerek barış görüşmelerinin önünü açmak',
  'q-ayt-tar-nr-17': 'Türkiye’nin bağımsızlığının uluslararası alanda tanınması ve kapitülasyonların kaldırılması',
  'q-ayt-tar-nr-18': '3 Mart 1924',
  'q-ayt-tar-nr-19': 'Eğitim kurumlarını ortak bir merkezî yönetim altında toplayarak öğretimde birliği sağlamak',
  'q-ayt-tar-nr-20': '1 Kasım 1928',
  'q-ayt-tar-nr-21': 'Boğazlar üzerindeki Türkiye egemenliğinin güçlenmesi ve geçiş rejiminin yeniden düzenlenmesi',
  'q-ayt-tar-nr-22': '1932',
  'q-ayt-tar-nr-23': 'Bulgaristan',
  'q-ayt-tar-nr-24': 'İran, Irak ve Afganistan',
  'q-ayt-tar-nr-25': '1952',
};

const failures: string[] = [];
const expectedIds = new Set(Object.keys(expectedAnswers));
const seenIds = new Set<string>();
const seenStems = new Set<string>();
const topicMap = new Map(TOPICS.map((topic) => [topic.id, topic] as const));
const literature = AYT_HUMANITIES_QUESTIONS.filter((question) => question.subject === 'edebiyat');
const history = AYT_HUMANITIES_QUESTIONS.filter((question) => question.subject === 'tarih');

if (AYT_HUMANITIES_QUESTIONS.length !== 50) {
  failures.push(`Soru sayısı 50 değil: ${AYT_HUMANITIES_QUESTIONS.length}.`);
}
if (literature.length !== 25) failures.push(`Edebiyat sorusu 25 değil: ${literature.length}.`);
if (history.length !== 25) failures.push(`Tarih sorusu 25 değil: ${history.length}.`);
if (expectedIds.size !== 50) failures.push('Bağımsız beklenen cevap listesi 50 kimlik içermiyor.');

for (const question of AYT_HUMANITIES_QUESTIONS) {
  const id = question.id;
  if (seenIds.has(id)) failures.push(`${id}: yinelenen soru kimliği.`);
  seenIds.add(id);

  if (!expectedIds.has(id)) failures.push(`${id}: beklenen cevap listesinde kayıt yok.`);
  const expectedAnswer = expectedAnswers[id];
  const actualAnswer = question.options[question.correctIndex];
  if (actualAnswer !== expectedAnswer) {
    failures.push(`${id}: doğru seçenek beklenen cevapla eşleşmiyor. Beklenen: "${expectedAnswer}", bulunan: "${actualAnswer}".`);
  }

  const normalizedStem = question.stem.trim().replace(/\s+/g, ' ').toLocaleLowerCase('tr-TR');
  if (seenStems.has(normalizedStem)) failures.push(`${id}: yinelenen soru kökü.`);
  seenStems.add(normalizedStem);

  if (question.track !== 'YKS-AYT') failures.push(`${id}: sınav türü YKS-AYT değil.`);
  if (!question.topicId || !topicMap.has(question.topicId)) failures.push(`${id}: konu kataloğunda bulunmayan konu kimliği.`);
  else {
    const topic = topicMap.get(question.topicId)!;
    if (topic.track !== question.track || topic.subject !== question.subject) failures.push(`${id}: konu-sınav-ders eşleşmesi hatalı.`);
  }
  if (question.options.length !== 5) failures.push(`${id}: beş seçenekli AYT formatına uygun değil.`);
  if (new Set(question.options.map((option) => option.trim().toLocaleLowerCase('tr-TR'))).size !== question.options.length) {
    failures.push(`${id}: yinelenen seçenek var.`);
  }
  if (question.explanation.trim().length < 35) failures.push(`${id}: açıklama yeterli uzunlukta değil.`);
  if (!question.learningOutcomes?.length) failures.push(`${id}: kazanım etiketi eksik.`);
  if (!question.source?.title.trim() || !question.source.publisher.trim() || !question.source.note.trim()) {
    failures.push(`${id}: kaynak künyesi eksik.`);
  }
  try {
    const url = new URL(question.source?.url ?? '');
    if (url.protocol !== 'https:') failures.push(`${id}: kaynak bağlantısı HTTPS değil.`);
  } catch {
    failures.push(`${id}: kaynak URL'si geçersiz.`);
  }
  if (question.reviewStatus !== 'pending' || question.verification?.status !== 'needs-review') {
    failures.push(`${id}: bağımsız uzman incelemesi tamamlanmadan yayımlanabilir duruma geçirilmiş.`);
  }
  for (const issue of validateQuestionStructure(question)) {
    failures.push(`${id}: şema hatası — ${issue.message}`);
  }

  console.log(`Kontrol: ${id} | Cevap: ${actualAnswer} | ${failures.length === 0 ? 'Yapısal ve cevap anahtarı kontrolü geçti' : 'Kontrol kaydı oluşturuldu'}`);
}

for (const id of expectedIds) {
  if (!seenIds.has(id)) failures.push(`${id}: soru havuzunda eksik.`);
}

console.log(`\nAYT Edebiyat: ${literature.length}/25`);
console.log(`AYT Tarih: ${history.length}/25`);
console.log(`Tek tek cevap anahtarı karşılaştırması: ${Object.keys(expectedAnswers).length}`);

if (failures.length) {
  console.error('\nAYT EDEBİYAT/TARİH DENETİMİ BAŞARISIZ:');
  for (const failure of failures) console.error(`- ${failure}`);
  process.exitCode = 1;
} else {
  console.log('AYT EDEBİYAT/TARİH DENETİMİ BAŞARILI: 50 soru; adet, konu, seçenek, kaynak, açıklama ve beklenen cevap kontrolleri geçti.');
  console.log('Yayın kapısı açık değil: bağımsız alan uzmanı doğrulaması ve editör onayı bekleniyor.');
}
