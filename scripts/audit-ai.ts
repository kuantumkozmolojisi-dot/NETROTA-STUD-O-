import { validateGeneratedQuestionDrafts } from '../src/lib/aiValidation';

const valid = [{
  topicLabel: 'Yüzdeler',
  difficulty: 'Orta',
  stem: 'Bir ürünün fiyatı önce yüzde 20 artırılıp sonra yüzde 20 azaltılıyor. Son fiyat ilk fiyata göre nasıldır?',
  options: ['Aynıdır', 'Yüzde 4 azdır', 'Yüzde 4 fazladır', 'Yüzde 20 azdır'],
  correctIndex: 1,
  explanation: 'Başlangıç fiyatı 100 alınırsa artışla 120 olur. Bu değerin yüzde 20 azaltılması 96 sonucunu verir.',
  explanationSteps: ['100 × 1,20 = 120', '120 × 0,80 = 96; ilk değere göre 4 azdır.'],
  learningOutcomes: ['Ardışık yüzde değişimlerini yorumlar.'],
}];

const good = validateGeneratedQuestionDrafts(valid);
if (good.issues.length || good.questions.length !== 1) {
  throw new Error('Geçerli taslak testi başarısız: ' + good.issues.join(' | '));
}

const bad = validateGeneratedQuestionDrafts([{
  ...valid[0],
  options: ['A', 'A', 'B'],
  correctIndex: 9,
  explanationSteps: ['Tek adım'],
  learningOutcomes: [],
}]);
if (!bad.issues.some((issue) => issue.includes('seçenek')) ||
    !bad.issues.some((issue) => issue.includes('indeksi')) ||
    !bad.issues.some((issue) => issue.includes('iki çözüm')) ||
    !bad.issues.some((issue) => issue.includes('kazanım'))) {
  throw new Error('Hatalı taslak reddedilmedi: ' + bad.issues.join(' | '));
}

console.log('Yapay zekâ soru taslağı denetimi başarılı: geçerli soru kabul edildi, bozuk seçenek/cevap/çözüm/kazanım reddedildi.');
