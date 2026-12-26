import type { Question } from '../types';

export type AuthorWorkPeriod = 'Tanzimat' | 'Servet' | 'Milli' | 'Cumhuriyet';
export interface AuthorWorkPair { work: string; author: string; period: AuthorWorkPeriod; fact: string; }

// Sınavlarda sık karşılaşılan temel eser-yazar ilişkilerinden hazırlanmış 50 eşleştirme.
export const AUTHOR_WORK_PAIRS: AuthorWorkPair[] = [
  {
    "work": "Şair Evlenmesi",
    "author": "Şinasi",
    "period": "Tanzimat",
    "fact": "Tanzimat tiyatrosunun önemli örneğidir; görücü usulü evliliği eleştiren tek perdelik bir komedidir."
  },
  {
    "work": "İntibah",
    "author": "Namık Kemal",
    "period": "Tanzimat",
    "fact": "Ali Bey, Mahpeyker ve Dilaşub çevresinde gelişen; yanlış seçimlerin sonuçlarını işleyen bir romandır."
  },
  {
    "work": "Cezmi",
    "author": "Namık Kemal",
    "period": "Tanzimat",
    "fact": "Osmanlı-Safevi mücadelesini tarihî olaylar ve kişiler üzerinden anlatan tarihî romandır."
  },
  {
    "work": "Araba Sevdası",
    "author": "Recaizade Mahmut Ekrem",
    "period": "Tanzimat",
    "fact": "Bihruz Bey tipi üzerinden gösterişçi alafrangalığı ve yanlış Batılılaşmayı eleştirir."
  },
  {
    "work": "Mai ve Siyah",
    "author": "Halit Ziya Uşaklıgil",
    "period": "Servet",
    "fact": "Ahmet Cemil'in sanat hayalleri ile hayatın gerçekleri arasındaki çatışmayı anlatır."
  },
  {
    "work": "Aşk-ı Memnu",
    "author": "Halit Ziya Uşaklıgil",
    "period": "Servet",
    "fact": "Bihter ve Behlül çevresinde gelişen yasak aşkı konu alan romandır."
  },
  {
    "work": "Eylül",
    "author": "Mehmet Rauf",
    "period": "Servet",
    "fact": "Suad, Süreyya ve Necip arasındaki duygusal çatışmaları iç çözümlemelerle işler; psikolojik romanın önemli örneğidir."
  },
  {
    "work": "Kırık Hayatlar",
    "author": "Halit Ziya Uşaklıgil",
    "period": "Servet",
    "fact": "Aile hayatı, ahlaki çözülme ve toplumsal ilişkileri ele alan Servetifünun romanıdır."
  },
  {
    "work": "Felâtun Bey ile Râkım Efendi",
    "author": "Ahmet Mithat Efendi",
    "period": "Tanzimat",
    "fact": "Yüzeysel Batılılaşan Felâtun Bey ile çalışkan ve ölçülü Râkım Efendi'yi karşılaştırır."
  },
  {
    "work": "Hasan Mellah",
    "author": "Ahmet Mithat Efendi",
    "period": "Tanzimat",
    "fact": "Macera ve serüven unsurlarının öne çıktığı Ahmet Mithat romanlarındandır."
  },
  {
    "work": "Taaşşuk-ı Talat ve Fitnat",
    "author": "Şemsettin Sami",
    "period": "Tanzimat",
    "fact": "Görücü usulü evliliğin doğurduğu sorunları ele alan ilk dönem Türkçe roman örneklerindendir."
  },
  {
    "work": "Sergüzeşt",
    "author": "Samipaşazade Sezai",
    "period": "Tanzimat",
    "fact": "Esaret kurumunu ve Dilber'in yaşadıklarını merkeze alan romandır."
  },
  {
    "work": "Karabibik",
    "author": "Nabizade Nazım",
    "period": "Tanzimat",
    "fact": "Antalya çevresindeki köy yaşamını ve köylünün geçim mücadelesini anlatır."
  },
  {
    "work": "Zehra",
    "author": "Nabizade Nazım",
    "period": "Tanzimat",
    "fact": "Kıskançlık ve intikam duygularını doğalcı gözlemle ele alan romandır."
  },
  {
    "work": "Küçük Şeyler",
    "author": "Samipaşazade Sezai",
    "period": "Tanzimat",
    "fact": "Türk edebiyatında modern kısa öykünün gelişiminde öncü kabul edilen hikâye kitabıdır."
  },
  {
    "work": "Vatan Yahut Silistre",
    "author": "Namık Kemal",
    "period": "Tanzimat",
    "fact": "Vatan sevgisi ve fedakârlık düşüncesini işleyen tiyatro eseridir."
  },
  {
    "work": "Makber",
    "author": "Abdülhak Hamit Tarhan",
    "period": "Tanzimat",
    "fact": "Eşinin ölümünün ardından yazdığı, ölüm ve yas düşüncesini sorgulayan şiirdir."
  },
  {
    "work": "Sahra",
    "author": "Abdülhak Hamit Tarhan",
    "period": "Tanzimat",
    "fact": "Doğa ve kır yaşamını şiire taşıyan, yenilikçi yönüyle anılan şiir kitabıdır."
  },
  {
    "work": "Hürriyet Kasidesi",
    "author": "Namık Kemal",
    "period": "Tanzimat",
    "fact": "Hürriyet, vatan ve millet düşüncelerini coşkulu bir söyleyişle işler."
  },
  {
    "work": "Terkib-i Bent",
    "author": "Ziya Paşa",
    "period": "Tanzimat",
    "fact": "Toplumsal aksaklıkları, insanın hâlini ve dönemin düzenini eleştiren manzum eseridir."
  },
  {
    "work": "Harabat",
    "author": "Ziya Paşa",
    "period": "Tanzimat",
    "fact": "Klasik şiir geleneğinden örnekleri bir araya getiren antoloji niteliğinde eserdir."
  },
  {
    "work": "Rübab-ı Şikeste",
    "author": "Tevfik Fikret",
    "period": "Servet",
    "fact": "Servetifünun şiir anlayışının dil ve biçim özelliklerini yansıtan şiir kitabıdır."
  },
  {
    "work": "Haluk'un Defteri",
    "author": "Tevfik Fikret",
    "period": "Servet",
    "fact": "Haluk kişisi üzerinden gençlik, çalışma, bilim ve ilerleme ideallerini işler."
  },
  {
    "work": "Sis",
    "author": "Tevfik Fikret",
    "period": "Servet",
    "fact": "İstanbul'u karanlık ve baskıcı bir atmosfer içinde tasvir eden şiirdir."
  },
  {
    "work": "Kendi Gök Kubbemiz",
    "author": "Yahya Kemal Beyatlı",
    "period": "Milli",
    "fact": "Yahya Kemal'in tarih, İstanbul ve millet hafızası etrafındaki şiirlerini bir araya getirir."
  },
  {
    "work": "Sessiz Gemi",
    "author": "Yahya Kemal Beyatlı",
    "period": "Milli",
    "fact": "Ölümü, geri dönülmeyen bir yolculuk imgesiyle anlatan şiirdir."
  },
  {
    "work": "Çile",
    "author": "Necip Fazıl Kısakürek",
    "period": "Cumhuriyet",
    "fact": "Şairin metafizik arayışını, yalnızlığını ve iç hesaplaşmasını yansıtan şiir kitabıdır."
  },
  {
    "work": "Kaldırımlar",
    "author": "Necip Fazıl Kısakürek",
    "period": "Cumhuriyet",
    "fact": "Gece, yalnızlık ve şehirdeki insanın iç dünyasını öne çıkaran şiirdir."
  },
  {
    "work": "Safahat",
    "author": "Mehmet Akif Ersoy",
    "period": "Milli",
    "fact": "Toplumsal hayatı, ahlakı, inancı ve dönemin sorunlarını şiirle anlatan külliyattır."
  },
  {
    "work": "Han Duvarları",
    "author": "Faruk Nafiz Çamlıbel",
    "period": "Milli",
    "fact": "Anadolu yolculuğu ve memleket manzaralarını anlatan uzun şiirdir."
  },
  {
    "work": "Çoban Çeşmesi",
    "author": "Faruk Nafiz Çamlıbel",
    "period": "Milli",
    "fact": "Memleketçi şiir anlayışıyla anılan, Anadolu ve aşk imgelerini bir araya getiren şiirdir."
  },
  {
    "work": "Memleketimden İnsan Manzaraları",
    "author": "Nazım Hikmet",
    "period": "Cumhuriyet",
    "fact": "Farklı toplumsal kesimlerden insanları ve Türkiye'nin yakın tarihini geniş bir şiir anlatısıyla işler."
  },
  {
    "work": "835 Satır",
    "author": "Nazım Hikmet",
    "period": "Cumhuriyet",
    "fact": "Nazım Hikmet'in ilk dönem şiirlerini ve serbest nazım arayışını yansıtan kitaptır."
  },
  {
    "work": "Destan Gibi",
    "author": "Orhan Veli Kanık",
    "period": "Cumhuriyet",
    "fact": "Garip şiir anlayışının yalın dili ve gündelik yaşama yönelen bakışıyla ilişkilidir."
  },
  {
    "work": "Vazgeçemediğim",
    "author": "Orhan Veli Kanık",
    "period": "Cumhuriyet",
    "fact": "Orhan Veli'nin yalın söyleyişini ve gündelik hayatı şiire taşıyan şiir kitaplarındandır."
  },
  {
    "work": "Çankaya",
    "author": "Falih Rıfkı Atay",
    "period": "Milli",
    "fact": "Atatürk'ü, Cumhuriyet'in kuruluş yıllarını ve dönemin tanıklıklarını anı türünde aktarır."
  },
  {
    "work": "Ateşten Gömlek",
    "author": "Halide Edip Adıvar",
    "period": "Milli",
    "fact": "Kurtuluş Savaşı'nı ve savaşın insanlar üzerindeki etkisini anlatan romandır."
  },
  {
    "work": "Sinekli Bakkal",
    "author": "Halide Edip Adıvar",
    "period": "Milli",
    "fact": "Rabia karakteri çevresinde Osmanlı toplumundaki kültürel karşılaşmaları ve değişimi işler."
  },
  {
    "work": "Yaban",
    "author": "Yakup Kadri Karaosmanoğlu",
    "period": "Milli",
    "fact": "Anadolu köylüsü ile aydın arasındaki kopukluğu Kurtuluş Savaşı sonrasının koşullarında ele alır."
  },
  {
    "work": "Ankara",
    "author": "Yakup Kadri Karaosmanoğlu",
    "period": "Milli",
    "fact": "Cumhuriyet'in kuruluşundan sonraki toplumsal değişimi Ankara şehri üzerinden izler."
  },
  {
    "work": "Kiralık Konak",
    "author": "Yakup Kadri Karaosmanoğlu",
    "period": "Milli",
    "fact": "Üç kuşak üzerinden Osmanlı toplumundaki çözülmeyi ve kuşak çatışmasını anlatır."
  },
  {
    "work": "Kuyucaklı Yusuf",
    "author": "Sabahattin Ali",
    "period": "Cumhuriyet",
    "fact": "Yusuf'un kasaba yaşamında karşılaştığı adaletsizlikleri ve toplumsal baskıyı işler."
  },
  {
    "work": "Kürk Mantolu Madonna",
    "author": "Sabahattin Ali",
    "period": "Cumhuriyet",
    "fact": "Raif Efendi'nin geçmişte yaşadığı aşkı ve iç dünyasını geriye dönüşlerle anlatır."
  },
  {
    "work": "İçimizdeki Şeytan",
    "author": "Sabahattin Ali",
    "period": "Cumhuriyet",
    "fact": "Ömer'in kararları üzerinden sorumluluktan kaçışı ve kendini kandırmayı sorgular."
  },
  {
    "work": "Saatleri Ayarlama Enstitüsü",
    "author": "Ahmet Hamdi Tanpınar",
    "period": "Cumhuriyet",
    "fact": "Hayri İrdal'ın hikâyesi üzerinden modernleşme, zaman ve bürokrasi kavramlarını ironik biçimde ele alır."
  },
  {
    "work": "Huzur",
    "author": "Ahmet Hamdi Tanpınar",
    "period": "Cumhuriyet",
    "fact": "Mümtaz ve Nuran'ın hikâyesi çevresinde aşk, musikî, İstanbul ve iç dünya temalarını birleştirir."
  },
  {
    "work": "Beş Şehir",
    "author": "Ahmet Hamdi Tanpınar",
    "period": "Cumhuriyet",
    "fact": "Ankara, Erzurum, Konya, Bursa ve İstanbul'u tarihî ve kültürel yönleriyle anlatan deneme-gezi kitabıdır."
  },
  {
    "work": "Tutunamayanlar",
    "author": "Oğuz Atay",
    "period": "Cumhuriyet",
    "fact": "Selim Işık'ın hayatı çevresinde bireyin toplumla uyuşmazlığını deneysel anlatım teknikleriyle işler."
  },
  {
    "work": "Tehlikeli Oyunlar",
    "author": "Oğuz Atay",
    "period": "Cumhuriyet",
    "fact": "Hikmet Benol'un iç dünyasını, kimlik arayışını ve gerçeklikle oyun arasındaki sınırı sorgular."
  },
  {
    "work": "Aylak Adam",
    "author": "Yusuf Atılgan",
    "period": "Cumhuriyet",
    "fact": "C. adlı karakterin şehir yaşamında anlam ve yakınlık arayışını modernist bir anlatımla işler."
  }
];

// TYT yönü eser → yazar, AYT yönü yazar → eser. Çeldiriciler aynı edebî dönemden seçilir.
const AUTHOR_DISTRACTORS: Record<AuthorWorkPeriod, string[]> = {
  "Tanzimat": [
    "Şinasi",
    "Namık Kemal",
    "Recaizade Mahmut Ekrem",
    "Ahmet Mithat Efendi",
    "Şemsettin Sami",
    "Samipaşazade Sezai",
    "Nabizade Nazım",
    "Abdülhak Hamit Tarhan",
    "Ziya Paşa"
  ],
  "Servet": [
    "Halit Ziya Uşaklıgil",
    "Mehmet Rauf",
    "Tevfik Fikret",
    "Cenap Şahabettin",
    "Hüseyin Cahit Yalçın",
    "Ahmet Şuayb",
    "Süleyman Nazif"
  ],
  "Milli": [
    "Yahya Kemal Beyatlı",
    "Mehmet Akif Ersoy",
    "Faruk Nafiz Çamlıbel",
    "Falih Rıfkı Atay",
    "Halide Edip Adıvar",
    "Yakup Kadri Karaosmanoğlu",
    "Ömer Seyfettin",
    "Reşat Nuri Güntekin"
  ],
  "Cumhuriyet": [
    "Nazım Hikmet",
    "Orhan Veli Kanık",
    "Necip Fazıl Kısakürek",
    "Sabahattin Ali",
    "Ahmet Hamdi Tanpınar",
    "Oğuz Atay",
    "Yusuf Atılgan",
    "Melih Cevdet Anday",
    "Oktay Rifat",
    "Sait Faik Abasıyanık",
    "Haldun Taner"
  ]
};
const unique = (values: string[]) => [...new Set(values)];

function pickDistractors(values: string[], answer: string, count: number, seed: number): string[] {
  const pool = unique(values).filter((value) => value !== answer);
  if (pool.length < count) throw new Error('Yazar-eser soru havuzunda yeterli çeldirici yok.');
  return Array.from({ length: count }, (_, index) => pool[(seed + index) % pool.length]);
}

function makeOptions(answer: string, distractors: string[], correctIndex: number): string[] {
  const options = unique(distractors).filter((value) => value !== answer).slice(0, 4);
  if (options.length !== 4) throw new Error('Her soru için dört farklı çeldirici gerekli.');
  options.splice(correctIndex, 0, answer);
  return options;
}

const tytQuestions: Question[] = AUTHOR_WORK_PAIRS.map((pair, index) => {
  const distractors = pickDistractors(AUTHOR_DISTRACTORS[pair.period], pair.author, 4, index);
  const correctIndex = (index * 2 + 1) % 5;
  return {
    id: `q-yazar-tyt-${String(index + 1).padStart(3, '0')}`,
    track: 'YKS-TYT', subject: 'turkce', topicLabel: 'Yazar-Eser Bilgisi',
    difficulty: index % 10 === 0 ? 'Kolay' : index % 4 === 0 ? 'Zor' : 'Orta',
    stem: `${pair.work} adlı eserin yazarı aşağıdakilerden hangisidir?`,
    options: makeOptions(pair.author, distractors, correctIndex), correctIndex,
    explanation: `Doğru eşleştirme: ${pair.work} — ${pair.author}. ${pair.fact}`,
  };
});

const aytQuestions: Question[] = AUTHOR_WORK_PAIRS.map((pair, index) => {
  // Aynı yazarın başka eserleri çeldirici olamaz; çünkü birden fazla doğru cevap doğurur.
  const samePeriodWorks = AUTHOR_WORK_PAIRS
    .filter((candidate) => candidate.period === pair.period && candidate.author !== pair.author)
    .map((candidate) => candidate.work);
  const otherPeriodWorks = AUTHOR_WORK_PAIRS
    .filter((candidate) => candidate.author !== pair.author)
    .map((candidate) => candidate.work);
  const distractors = pickDistractors([...samePeriodWorks, ...otherPeriodWorks], pair.work, 4, index * 5 + 2);
  const correctIndex = (index * 3 + 2) % 5;
  return {
    id: `q-yazar-ayt-${String(index + 1).padStart(3, '0')}`,
    track: 'YKS-AYT', subject: 'edebiyat', topicLabel: 'Yazar-Eser Bilgisi',
    difficulty: index % 8 === 0 ? 'Kolay' : index % 3 === 0 ? 'Zor' : 'Orta',
    stem: `${pair.author} tarafından yazılan eser aşağıdakilerden hangisidir?`,
    options: makeOptions(pair.work, distractors, correctIndex), correctIndex,
    explanation: `Doğru eşleştirme: ${pair.author} — ${pair.work}. ${pair.fact}`,
  };
});

export const AUTHOR_WORK_QUESTIONS: Question[] = [...tytQuestions, ...aytQuestions];
