import type { Question, QuestionSource } from '../types';

type SourceKey =
  | 'kutadgu' | 'kasgarli' | 'ahmetYesevi' | 'atabet' | 'gazel' | 'kaside' | 'mesnevi' | 'tanzimatLiterature' | 'sinasi'
  | 'namikKemal' | 'recaizade' | 'servet' | 'halitZiya' | 'fecr'
  | 'omerSeyfettin' | 'gencKalemler' | 'yakupKadri' | 'resatNuri'
  | 'halideEdip' | 'modernPoetry'
  | 'tanzimatHistory' | 'islahat' | 'kanuniEsasi' | 'mesrutiyet'
  | 'balkanWars' | 'worldWarOne' | 'mondros' | 'ataturk' | 'misak'
  | 'tbmm' | 'mudanya' | 'lozan' | 'reforms' | 'alphabet'
  | 'montreux' | 'league' | 'balkanPact' | 'saadabad' | 'nato';

const SOURCES: Record<SourceKey, QuestionSource> = {
  kutadgu: {
    title: 'Kutadgu Bilig',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/kutadgu-bilig',
    accessedAt: '2026-12-27',
    note: 'Eserin yazarı, sunulduğu dönem, mesnevi biçimi ve siyasetname niteliği için başvuru kaynağı.',
  },
  kasgarli: {
    title: 'Kâşgarlı Mahmud',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/kasgarli-mahmud',
    accessedAt: '2026-12-27',
    note: 'Dîvânu Lugâti’t-Türk’ün yazarı ve sözlük niteliği için başvuru kaynağı.',
  },
  ahmetYesevi: {
    title: 'Ahmed Yesevî',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/ahmed-yesevi',
    accessedAt: '2026-12-27',
    note: 'Divân-ı Hikmet’in gelenek içindeki yeri ve Ahmet Yesevî ile ilişkisi için başvuru kaynağı.',
  },
  atabet: {
    title: 'Atabetü’l-Hakayık',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/atabetul-hakayik',
    accessedAt: '2026-12-27',
    note: 'Atabetü’l-Hakayık’ın yazarı ve öğretici niteliği için başvuru kaynağı.',
  },
  gazel: {
    title: 'Gazel',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/gazel',
    accessedAt: '2026-12-27',
    note: 'Gazel nazım biçiminin beyit ve kafiye düzeni için başvuru kaynağı.',
  },
  kaside: {
    title: 'Kaside',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/kaside',
    accessedAt: '2026-12-27',
    note: 'Kaside bölümlerinin işlevleri için başvuru kaynağı.',
  },
  mesnevi: {
    title: 'Mesnevi',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/mesnevi',
    accessedAt: '2026-12-27',
    note: 'Mesnevi nazım biçiminin kafiye düzeni ve uzun anlatılarda kullanımı için başvuru kaynağı.',
  },
  tanzimatLiterature: {
    title: 'Tanzimat Edebiyatı',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/tanzimat-edebiyati',
    accessedAt: '2026-12-27',
    note: 'Tanzimat edebiyatının dönemleri ve sanat anlayışı için başvuru kaynağı.',
  },
  sinasi: {
    title: 'Şinâsi',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/sinasi',
    accessedAt: '2026-12-27',
    note: 'Tercümân-ı Ahvâl, Şair Evlenmesi ve yenileşme edebiyatındaki yeri için başvuru kaynağı.',
  },
  namikKemal: {
    title: 'Nâmık Kemal',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/namik-kemal',
    accessedAt: '2026-12-27',
    note: 'Cezmi ve Tanzimat dönemi edebî kişiliği için başvuru kaynağı.',
  },
  recaizade: {
    title: 'Recaizâde Mahmud Ekrem',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/recaizade-mahmud-ekrem',
    accessedAt: '2026-12-27',
    note: 'Araba Sevdası ve yazar-eser eşleştirmesi için başvuru kaynağı.',
  },
  servet: {
    title: 'Servet-i Fünûn',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/servet-i-funun',
    accessedAt: '2026-12-27',
    note: 'Derginin yayın tarihi ve Edebiyât-ı Cedîde topluluğuyla ilişkisi için başvuru kaynağı.',
  },
  halitZiya: {
    title: 'Uşaklıgil, Halit Ziya',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/usakligil-halit-ziya',
    accessedAt: '2026-12-27',
    note: 'Mâi ve Siyah ile Aşk-ı Memnû eserlerinin yazarını doğrulamak için başvuru kaynağı.',
  },
  fecr: {
    title: 'Fecr-i Âtî',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/fecr-i-ati',
    accessedAt: '2026-12-27',
    note: 'Topluluğun beyannamesi, sanat anlayışı ve temsilcileri için başvuru kaynağı.',
  },
  omerSeyfettin: {
    title: 'Ömer Seyfeddin',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/omer-seyfeddin',
    accessedAt: '2026-12-27',
    note: 'Yeni Lisan hareketi ve Ömer Seyfeddin’in edebî kimliği için başvuru kaynağı.',
  },
  gencKalemler: {
    title: 'Genç Kalemler',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/genc-kalemler',
    accessedAt: '2026-12-27',
    note: 'Yeni Lisan hareketi ve derginin yazar kadrosu için başvuru kaynağı.',
  },
  yakupKadri: {
    title: 'Yakup Kadri Karaosmanoğlu',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/yakup-kadri-karaosmanoglu',
    accessedAt: '2026-12-27',
    note: 'Yaban romanının yazarı ve Millî Edebiyat-Cumhuriyet dönemi romanı için başvuru kaynağı.',
  },
  resatNuri: {
    title: 'Reşat Nuri Güntekin',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/resat-nuri-guntekin',
    accessedAt: '2026-12-27',
    note: 'Çalıkuşu romanının yazarı için başvuru kaynağı.',
  },
  halideEdip: {
    title: 'Halide Edib Adıvar',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/halide-edib-adivar',
    accessedAt: '2026-12-27',
    note: 'Ateşten Gömlek romanının yazarı için başvuru kaynağı.',
  },
  modernPoetry: {
    title: 'Türk Edebiyatında Cumhuriyet Dönemi Şiir Hareketleri',
    publisher: 'Millî Eğitim Bakanlığı / OGM Materyal',
    url: 'https://ogmmateryal.eba.gov.tr/',
    accessedAt: '2026-12-27',
    note: 'Garip ve İkinci Yeni şiir anlayışlarının ders kapsamındaki özellikleri için başvuru adresi.',
  },
  tanzimatHistory: {
    title: 'Tanzimat',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/tanzimat',
    accessedAt: '2026-12-27',
    note: 'Tanzimat Fermanı’nın tarihi, amaçları ve reform süreci için başvuru kaynağı.',
  },
  islahat: {
    title: 'Islahat Fermanı',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/islahat-fermani',
    accessedAt: '2026-12-27',
    note: '1856 Islahat Fermanı ve gayrimüslim tebaanın hukukî statüsü için başvuru kaynağı.',
  },
  kanuniEsasi: {
    title: 'Kânûn-ı Esâsî',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/kanun-i-esasi',
    accessedAt: '2026-12-27',
    note: '1876 tarihli Osmanlı anayasası ve anayasal yönetim süreci için başvuru kaynağı.',
  },
  mesrutiyet: {
    title: 'Meşrutiyet',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/mesrutiyet',
    accessedAt: '2026-12-27',
    note: 'Osmanlı meşrutiyet dönemleri ve 1908 gelişmeleri için başvuru kaynağı.',
  },
  balkanWars: {
    title: 'Balkan Savaşları',
    publisher: 'Türk Tarih Kurumu',
    url: 'https://islamansiklopedisi.org.tr/balkan-savaslari',
    accessedAt: '2026-12-27',
    note: 'Balkan Savaşlarının Osmanlı Devleti’nin Avrupa’daki topraklarına etkisi için başvuru kaynağı.',
  },
  worldWarOne: {
    title: 'Birinci Dünya Savaşı',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/birinci-dunya-savasi',
    accessedAt: '2026-12-27',
    note: 'Osmanlı Devleti’nin savaşa katıldığı blok ve savaşın genel çerçevesi için başvuru kaynağı.',
  },
  mondros: {
    title: 'Mondros Mütarekesi',
    publisher: 'Türk Tarih Kurumu',
    url: 'https://islamansiklopedisi.org.tr/mondros-mutarekesi',
    accessedAt: '2026-12-27',
    note: '30 Ekim 1918 tarihli ateşkes ve 7. madde hakkında başvuru kaynağı.',
  },
  ataturk: {
    title: 'Mustafa Kemal Atatürk',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/mustafa-kemal-ataturk',
    accessedAt: '2026-12-27',
    note: 'Amasya, Erzurum ve Sivas süreçlerinin tarih sırası için biyografik kronoloji kaynağı.',
  },
  misak: {
    title: 'Misakımillî’nin kabul edilişinin yıl dönümüne ilişkin TBMM açıklaması',
    publisher: 'Türkiye Büyük Millet Meclisi',
    url: 'https://tbmm.gov.tr/Milletvekili/UyeGenelKurulKonusmalariDetay?eid=121821',
    accessedAt: '2026-12-27',
    note: 'Misakımillî kararlarının Meclis-i Mebusan’da kabul tarihi için TBMM kaydı.',
  },
  tbmm: {
    title: 'Türkiye Büyük Millet Meclisi',
    publisher: 'Türkiye Büyük Millet Meclisi',
    url: 'https://www.tbmm.gov.tr/milletvekili/UyeGenelKurulKonusmalariDetay?eid=123094',
    accessedAt: '2026-12-27',
    note: '23 Nisan 1920’de TBMM’nin açılışı ve millî egemenlik vurgusu için TBMM kaydı.',
  },
  mudanya: {
    title: 'Mudanya Mütarekesi',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/mudanya-mutarekesi',
    accessedAt: '2026-12-27',
    note: '11 Ekim 1922 tarihli ateşkesin niteliği ve Lozan’a giden süreç için başvuru kaynağı.',
  },
  lozan: {
    title: 'Lozan Antlaşması',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/lozan-antlasmasi',
    accessedAt: '2026-12-27',
    note: '24 Temmuz 1923 tarihli barış antlaşması ve kapitülasyonların kaldırılması için başvuru kaynağı.',
  },
  reforms: {
    title: 'Atatürk İlke ve İnkılapları',
    publisher: 'Atatürk Araştırma Merkezi',
    url: 'https://atam.gov.tr/',
    accessedAt: '2026-12-27',
    note: 'Cumhuriyet dönemi hukuk, eğitim ve yönetim reformları için kurumsal başvuru adresi.',
  },
  alphabet: {
    title: 'Harf İnkılabı',
    publisher: 'Türk Dil Kurumu',
    url: 'https://www.tdk.gov.tr/',
    accessedAt: '2026-12-27',
    note: '1 Kasım 1928 tarihli Türk harflerinin kabulü süreci için kurumsal başvuru adresi.',
  },
  montreux: {
    title: 'Türk Boğazları ve Montrö Sözleşmesi',
    publisher: 'T.C. Dışişleri Bakanlığı',
    url: 'https://www.mfa.gov.tr/turk-bogazlari.tr.mfa',
    accessedAt: '2026-12-27',
    note: '20 Temmuz 1936 tarihli sözleşme ve Boğazlar rejimi için resmî başvuru kaynağı.',
  },
  league: {
    title: 'Milletler Cemiyeti',
    publisher: 'TDV İslâm Ansiklopedisi',
    url: 'https://islamansiklopedisi.org.tr/milletler-cemiyeti',
    accessedAt: '2026-12-27',
    note: 'Türkiye’nin Milletler Cemiyetine üyelik süreci için başvuru kaynağı.',
  },
  balkanPact: {
    title: 'Balkan Antantı',
    publisher: 'Türk Tarih Kurumu',
    url: 'https://ttk.gov.tr/',
    accessedAt: '2026-12-27',
    note: '1934 Balkan Antantı ve taraf ülkeler için kurumsal başvuru adresi.',
  },
  saadabad: {
    title: 'Sadâbâd Paktı',
    publisher: 'Türk Tarih Kurumu',
    url: 'https://ttk.gov.tr/',
    accessedAt: '2026-12-27',
    note: '1937 Sadâbâd Paktı ve katılımcı devletler için kurumsal başvuru adresi.',
  },
  nato: {
    title: 'Türkiye-NATO İlişkileri',
    publisher: 'T.C. Dışişleri Bakanlığı',
    url: 'https://www.mfa.gov.tr/nato.tr.mfa',
    accessedAt: '2026-12-27',
    note: 'Türkiye’nin 1952’de NATO’ya katılımı için resmî başvuru adresi.',
  },
};

interface Draft {
  subject: 'edebiyat' | 'tarih';
  topicId: string;
  topicLabel: string;
  difficulty: 'Kolay' | 'Orta' | 'Zor';
  stem: string;
  options: [string, string, string, string, string];
  correctIndex: number;
  explanation: string;
  outcome: string;
  source: SourceKey;
}

const DRAFTS: Draft[] = [
  // AYT Türk Dili ve Edebiyatı — 25 özgün soru
  { subject: 'edebiyat', topicId: 'ayt-edb-4', topicLabel: 'İslamiyet Etkisindeki İlk Türk Eserleri', difficulty: 'Kolay', stem: 'Kutadgu Bilig adlı eserin yazarı aşağıdakilerden hangisidir?', options: ['Kaşgarlı Mahmud', 'Yusuf Has Hacip', 'Edip Ahmet Yükneki', 'Ahmet Yesevi', 'Ali Şir Nevai'], correctIndex: 1, explanation: 'Kutadgu Bilig, Yusuf Has Hacip tarafından XI. yüzyılda yazılmış ve Karahanlı hükümdarı Tavgaç Buğra Han’a sunulmuştur.', outcome: 'İlk İslami Türkçe eserleri yazarlarıyla eşleştirir.', source: 'kutadgu' },
  { subject: 'edebiyat', topicId: 'ayt-edb-4', topicLabel: 'İslamiyet Etkisindeki İlk Türk Eserleri', difficulty: 'Orta', stem: 'Kutadgu Bilig’in türü ve temel amacı birlikte düşünüldüğünde aşağıdakilerden hangisi doğrudur?', options: ['Halk hikâyesidir; sözlü kültürü derlemek amacı taşır.', 'Divan şiiri antolojisidir; nazım biçimlerini öğretir.', 'Mesnevi biçiminde yazılmış, iyi yönetim ve mutluluk konusunda öğütler veren bir eserdir.', 'Sözlü destandır; Türklerin göçlerini anlatır.', 'Tasavvufi şiirler toplamıdır; tekke törenlerinde okunmak üzere hazırlanmıştır.'], correctIndex: 2, explanation: 'Kutadgu Bilig mesnevi tarzında yazılmıştır. Eserde ideal insan, toplum ve devlet düzeni; adalet, akıl, saadet ve sorumluluk kavramları üzerinden ele alınır.', outcome: 'Kutadgu Bilig’in biçim ve içerik özelliklerini yorumlar.', source: 'kutadgu' },
  { subject: 'edebiyat', topicId: 'ayt-edb-4', topicLabel: 'İslamiyet Etkisindeki İlk Türk Eserleri', difficulty: 'Kolay', stem: 'Dîvânu Lugâti’t-Türk’ün hazırlanış amacı aşağıdakilerden hangisiyle en doğru açıklanır?', options: ['Araplara Türkçeyi ve Türk boylarının dil malzemesini tanıtmak', 'Farsçayı devletin resmî dili hâline getirmek', 'Türk destanlarını tek bir manzum metinde toplamak', 'Anadolu Türkçesinin ilk dil bilgisi kitabını yazmak', 'Osmanlı sarayında kullanılacak şiir kalıplarını öğretmek'], correctIndex: 0, explanation: 'Kaşgarlı Mahmud’un eseri Araplara Türkçe öğretmek ve Türkçenin söz varlığını göstermek amacıyla hazırlanmış kapsamlı bir sözlüktür.', outcome: 'Dîvânu Lugâti’t-Türk’ün sözlük ve dil tarihi niteliğini açıklar.', source: 'kasgarli' },
  { subject: 'edebiyat', topicId: 'ayt-edb-4', topicLabel: 'İslamiyet Etkisindeki İlk Türk Eserleri', difficulty: 'Kolay', stem: 'Atabetü’l-Hakayık adlı ahlaki-didaktik eserin yazarı kimdir?', options: ['Yusuf Has Hacip', 'Kaşgarlı Mahmud', 'Ahmet Yesevi', 'Edip Ahmet Yükneki', 'Hoca Ahmet Fakih'], correctIndex: 3, explanation: 'Atabetü’l-Hakayık, Edip Ahmet Yükneki’ye ait öğretici nitelikli bir eserdir; bilgi, doğruluk ve ahlak konularını işler.', outcome: 'Geçiş dönemi eserlerinin yazarlarını ayırt eder.', source: 'atabet' },
  { subject: 'edebiyat', topicId: 'ayt-edb-4', topicLabel: 'İslamiyet Etkisindeki İlk Türk Eserleri', difficulty: 'Kolay', stem: 'Divân-ı Hikmet adlı tasavvufi şiir geleneği aşağıdaki isimlerden hangisiyle ilişkilidir?', options: ['Yunus Emre', 'Hoca Dehhânî', 'Ahmet Yesevi', 'Süleyman Çelebi', 'Niyazi Mısrî'], correctIndex: 2, explanation: 'Divân-ı Hikmet, hikmet adı verilen tasavvufi şiirleriyle tanınan Ahmet Yesevi’nin adıyla anılır.', outcome: 'İlk Türk tasavvuf edebiyatı temsilcilerini tanır.', source: 'ahmetYesevi' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Orta', stem: 'Gazel nazım biçiminde beyitlerin kafiye düzeni aşağıdakilerden hangisidir?', options: ['abab / cccb / dddb', 'aa / bb / cc / dd', 'ab / ab / cc / dd', 'aa / ba / ca / da', 'ab / cb / db / eb'], correctIndex: 3, explanation: 'Gazelin ilk beyti kendi arasında kafiyelidir; sonraki beyitlerin ikinci dizeleri ilk beyitle kafiyelenir. Şema aa, ba, ca, da biçimindedir.', outcome: 'Divan şiirinin nazım biçimlerini biçim özelliklerinden tanır.', source: 'gazel' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Orta', stem: 'Klasik kasidede şairin övdüğü kişiyi ve onun özelliklerini anlattığı bölüm aşağıdakilerden hangisidir?', options: ['Nesib', 'Methiye', 'Girizgâh', 'Tegazzül', 'Fahriye'], correctIndex: 1, explanation: 'Methiye, kasidenin sunulduğu kişinin övüldüğü bölümdür. Nesib giriş, girizgâh geçiş, fahriye şairin kendisini övdüğü bölümdür.', outcome: 'Kaside bölümlerinin işlevlerini birbirinden ayırır.', source: 'kaside' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Kolay', stem: 'Mesnevi nazım biçiminin uzun olayları anlatmaya elverişli olmasını sağlayan temel özellik hangisidir?', options: ['Her dörtlüğün aynı nakaratla bitmesi', 'Bütün dizelerin tek bir kafiyeye bağlanması', 'Her beytin kendi içinde kafiyelenebilmesi', 'Yalnızca hece ölçüsüyle yazılması', 'Her şiirin on dört dizeden oluşması'], correctIndex: 2, explanation: 'Mesnevide beyitler kendi aralarında kafiyelenir (aa, bb, cc...). Bu yapı, uzun hikâye ve mesnevilerin yazılmasını kolaylaştırır.', outcome: 'Mesnevinin kafiye düzeni ile kullanım amacını ilişkilendirir.', source: 'mesnevi' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Kolay', stem: 'Tanzimat edebiyatının birinci dönem sanatçılarında öne çıkan anlayış aşağıdakilerden hangisidir?', options: ['Sanat toplumdan bütünüyle koparılmalıdır.', 'Dil yalnızca bireysel duygu ve hayalleri anlatmalıdır.', 'Şiirde geleneksel mazmunlar tek amaç olmalıdır.', 'Sanatçı yalnız biçim kusursuzluğunu önemsemelidir.', 'Toplumu eğitme ve sosyal sorunları gündeme getirme amacı öne çıkar.'], correctIndex: 4, explanation: 'Birinci dönem Tanzimat sanatçıları edebiyatı toplumu bilinçlendirmek için bir araç olarak görmüş; özgürlük, adalet, vatan ve hak gibi konuları işlemiştir.', outcome: 'Tanzimat birinci döneminin sanat anlayışını açıklar.', source: 'tanzimatLiterature' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Orta', stem: 'Tanzimat edebiyatının ikinci döneminde görülen sanat anlayışı ve dil kullanımı için aşağıdakilerden hangisi daha uygundur?', options: ['Sanat için sanat eğilimi ve daha ağır, süslü bir anlatım', 'Halkın konuşma dilini tek ölçüt kabul eden yalın anlatım', 'Yalnızca anonim halk ürünlerini kullanma', 'Şiirde aruzu tamamen terk edip heceye geçme', 'Edebiyatı yalnızca siyasal bildiri olarak değerlendirme'], correctIndex: 0, explanation: 'İkinci dönem sanatçıları estetik kaygıyı daha fazla öne çıkarmış, sanat için sanat anlayışına yaklaşmış ve dilde daha ağır bir üslup kullanmıştır.', outcome: 'Tanzimat dönemlerini sanat anlayışı bakımından karşılaştırır.', source: 'tanzimatLiterature' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Kolay', stem: 'Görücü usulü evliliği eleştiren, tek perdelik komedi türündeki Şair Evlenmesi adlı eser kime aittir?', options: ['Namık Kemal', 'Şinasi', 'Ahmet Mithat Efendi', 'Recaizade Mahmut Ekrem', 'Abdülhak Hamit Tarhan'], correctIndex: 1, explanation: 'Şair Evlenmesi, Şinasi’nin Batılı tiyatro anlayışıyla kaleme aldığı ve görücü usulü evliliği eleştirdiği tek perdelik komedisidir.', outcome: 'Tanzimat dönemi tiyatro eserlerini yazarlarıyla eşleştirir.', source: 'sinasi' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Orta', stem: 'Tercümân-ı Ahvâl gazetesinin yayımlanmasıyla ilgili aşağıdaki bilgilerden hangisi doğrudur?', options: ['Servetifünun topluluğunun dergisidir.', 'Yalnızca şiir yayımlayan bir dergidir.', 'İlk resmî Osmanlı gazetesi olarak Takvim-i Vekayi’nin yerini almıştır.', 'Şinasi ve Âgâh Efendi’nin birlikte çıkardığı ilk özel Türkçe gazetedir.', 'II. Meşrutiyet’in ardından yayımlanmaya başlamıştır.'], correctIndex: 3, explanation: 'Tercümân-ı Ahvâl, 1860’ta Âgâh Efendi’nin imtiyazıyla Şinasi’nin de katkısıyla yayımlanmış, ilk özel Türkçe gazete kabul edilmiştir.', outcome: 'Tanzimat döneminde basın ve edebiyat ilişkisini değerlendirir.', source: 'sinasi' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Orta', stem: 'Namık Kemal’in tarihî roman niteliğiyle tanınan ve Kırım Hanlığı dönemini konu alan eseri hangisidir?', options: ['İntibah', 'Araba Sevdası', 'Cezmi', 'Felâtun Bey ile Râkım Efendi', 'Karabibik'], correctIndex: 2, explanation: 'Cezmi, Namık Kemal’in tarihî romanıdır ve XVI. yüzyıldaki Osmanlı-İran mücadeleleri çerçevesinde Kırım Hanlığı çevresindeki olayları işler.', outcome: 'Tanzimat dönemi romanlarını yazar ve konu bakımından tanır.', source: 'namikKemal' },
  { subject: 'edebiyat', topicId: 'ayt-edb-1', topicLabel: 'Divan ve Tanzimat Edebiyatı Dönemleri', difficulty: 'Kolay', stem: 'Araba Sevdası adlı romanın yazarı aşağıdakilerden hangisidir?', options: ['Recaizade Mahmut Ekrem', 'Samipaşazade Sezai', 'Nabizade Nazım', 'Ahmet Mithat Efendi', 'Şemsettin Sami'], correctIndex: 0, explanation: 'Araba Sevdası, Recaizade Mahmut Ekrem’in yanlış Batılılaşmayı Bihruz Bey üzerinden eleştirdiği romanıdır.', outcome: 'Tanzimat dönemi romanlarında yazar-eser ilişkisi kurar.', source: 'recaizade' },
  { subject: 'edebiyat', topicId: 'ayt-edb-2', topicLabel: 'Servetifünun ve Fecriati Edebiyatı', difficulty: 'Orta', stem: 'Servet-i Fünûn dergisinin yayın hayatı için aşağıdaki tarih aralıklarından hangisi doğrudur?', options: ['1840-1860', '1860-1876', '1876-1891', '1908-1912', '1891-1944'], correctIndex: 4, explanation: 'Servet-i Fünûn dergisi 1891’de yayımlanmaya başladı. Edebiyât-ı Cedîde topluluğunun yayın organı olarak özellikle 1896-1901 arasında öne çıktı.', outcome: 'Servet-i Fünûn dergisinin edebiyat tarihindeki yerini açıklar.', source: 'servet' },
  { subject: 'edebiyat', topicId: 'ayt-edb-2', topicLabel: 'Servetifünun ve Fecriati Edebiyatı', difficulty: 'Kolay', stem: 'Mâi ve Siyah ile Aşk-ı Memnû romanlarının yazarı kimdir?', options: ['Mehmet Rauf', 'Halit Ziya Uşaklıgil', 'Hüseyin Cahit Yalçın', 'Tevfik Fikret', 'Cenap Şahabettin'], correctIndex: 1, explanation: 'Mâi ve Siyah ile Aşk-ı Memnû, Servet-i Fünûn romanının önde gelen ismi Halit Ziya Uşaklıgil’in eserleridir.', outcome: 'Servetifünun romanında yazar-eser eşleştirmesi yapar.', source: 'halitZiya' },
  { subject: 'edebiyat', topicId: 'ayt-edb-2', topicLabel: 'Servetifünun ve Fecriati Edebiyatı', difficulty: 'Kolay', stem: 'Fecr-i Âtî topluluğunun beyannamesinde benimsediği temel ilke aşağıdakilerden hangisidir?', options: ['Halka doğru', 'Sanat toplum içindir', 'Sanat şahsî ve muhteremdir', 'Millî kaynaklara dönülmelidir', 'Dil sadeleştirilerek yalnız hece ölçüsü kullanılmalıdır'], correctIndex: 2, explanation: 'Fecr-i Âtî beyannamesi topluluğun sanat anlayışını “Sanat şahsî ve muhteremdir.” sözüyle ifade eder.', outcome: 'Fecr-i Âtî topluluğunun sanat anlayışını tanımlar.', source: 'fecr' },
  { subject: 'edebiyat', topicId: 'ayt-edb-2', topicLabel: 'Servetifünun ve Fecriati Edebiyatı', difficulty: 'Orta', stem: 'Fecr-i Âtî topluluğuyla anılan şair aşağıdakilerden hangisidir?', options: ['Ahmed Hâşim', 'Mehmet Âkif Ersoy', 'Faruk Nafiz Çamlıbel', 'Orhan Veli Kanık', 'Âşık Veysel'], correctIndex: 0, explanation: 'Ahmed Hâşim, Fecr-i Âtî çevresinde yer almış; sembolist ve empresyonist eğilimlerle anılan şiirler yazmıştır.', outcome: 'Fecr-i Âtî temsilcilerini dönemleriyle ilişkilendirir.', source: 'fecr' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Orta', stem: 'Ömer Seyfettin, Ziya Gökalp ve Ali Canip Yöntem’in dilde sadeleşmeyi savunan yazılarıyla öne çıktığı dergi hangisidir?', options: ['Servet-i Fünûn', 'Mecmua-i Fünûn', 'Dergâh', 'Genç Kalemler', 'Mavi'], correctIndex: 3, explanation: 'Genç Kalemler dergisi, 1911’de başlayan Yeni Lisan hareketinin başlıca yayın ortamı olmuş; dilin sadeleşmesini ve millî edebiyat anlayışını savunmuştur.', outcome: 'Yeni Lisan hareketini temsilcileri ve yayın organıyla tanır.', source: 'gencKalemler' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Kolay', stem: 'Millî Edebiyat anlayışında dil ve anlatım bakımından öne çıkan eğilim hangisidir?', options: ['Ağır tamlamalarla Arapça ve Farsça söz varlığını artırmak', 'Konuşma diline yaklaşan sade Türkçeyi ve anlaşılır anlatımı benimsemek', 'Yalnızca aruz ölçüsünü kullanmak', 'Edebî eserlerde toplumsal konulardan kaçınmak', 'Yalnızca yabancı edebiyatlardan çeviri yapmak'], correctIndex: 1, explanation: 'Millî Edebiyat hareketi, İstanbul Türkçesine dayanan sade ve anlaşılır bir dili savunmuş; yerli konulara ve millî kültüre yönelmiştir.', outcome: 'Millî Edebiyatın dil ve konu özelliklerini belirler.', source: 'omerSeyfettin' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Kolay', stem: 'Yaban romanı hangi yazara aittir?', options: ['Reşat Nuri Güntekin', 'Halide Edip Adıvar', 'Yakup Kadri Karaosmanoğlu', 'Refik Halit Karay', 'Peyami Safa'], correctIndex: 2, explanation: 'Yaban, Yakup Kadri Karaosmanoğlu’nun Millî Mücadele yıllarında aydın-halk ilişkisini ve Anadolu’nun koşullarını ele aldığı romanıdır.', outcome: 'Cumhuriyet dönemi romanlarında yazar-eser ilişkisi kurar.', source: 'yakupKadri' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Kolay', stem: 'Çalıkuşu romanının yazarı kimdir?', options: ['Reşat Nuri Güntekin', 'Halit Ziya Uşaklıgil', 'Yakup Kadri Karaosmanoğlu', 'Memduh Şevket Esendal', 'Sabahattin Ali'], correctIndex: 0, explanation: 'Çalıkuşu, Reşat Nuri Güntekin’in Feride adlı öğretmenin Anadolu’daki yaşamını anlattığı romanıdır.', outcome: 'Cumhuriyet dönemi romanlarını yazarlarıyla eşleştirir.', source: 'resatNuri' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Kolay', stem: 'Millî Mücadele’yi konu alan Ateşten Gömlek romanının yazarı aşağıdakilerden hangisidir?', options: ['Halide Edip Adıvar', 'Halikarnas Balıkçısı', 'Suat Derviş', 'Safiye Erol', 'Tomris Uyar'], correctIndex: 0, explanation: 'Ateşten Gömlek, Halide Edip Adıvar’ın Millî Mücadele’yi konu alan romanıdır; Türk edebiyatında savaş yıllarını işleyen önemli eserlerdendir.', outcome: 'Millî Mücadele temalı romanları yazarlarıyla tanır.', source: 'halideEdip' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Orta', stem: 'Garip hareketinin kurucu şairleri aşağıdaki seçeneklerin hangisinde birlikte verilmiştir?', options: ['Cemal Süreya, Turgut Uyar, Edip Cansever', 'Ahmet Haşim, Yahya Kemal, Mehmet Âkif', 'Nazım Hikmet, Necip Fazıl, Cahit Sıtkı', 'Orhan Veli, Melih Cevdet Anday, Oktay Rifat', 'Ziya Gökalp, Ömer Seyfettin, Ali Canip'], correctIndex: 3, explanation: 'Garip hareketi Orhan Veli Kanık, Melih Cevdet Anday ve Oktay Rifat’ın ortak şiir anlayışıyla şekillenmiştir; günlük konuşma dilini ve sıradan insanı şiire taşımıştır.', outcome: 'Cumhuriyet dönemi şiir topluluklarını temsilcileriyle ayırt eder.', source: 'modernPoetry' },
  { subject: 'edebiyat', topicId: 'ayt-edb-3', topicLabel: 'Millî Edebiyat ve Cumhuriyet Dönemi Romanı', difficulty: 'Orta', stem: 'İkinci Yeni şiirini Garip hareketinden ayıran belirgin özellik aşağıdakilerden hangisidir?', options: ['Ölçü ve uyağı bütün şiirlerde zorunlu tutması', 'İmgeyi, çağrışımı ve alışılmamış bağdaştırmaları öne çıkarması', 'Yalnızca halk şiiri nazım biçimlerini kullanması', 'Şiiri yalnızca tarihî olayları anlatmak için kullanması', 'Şiirde günlük konuşma dilini tek ölçüt kabul etmesi'], correctIndex: 1, explanation: 'İkinci Yeni’de imge, soyutlama ve alışılmamış bağdaştırmalar belirgindir. Garip’in yalın ve gündelik söyleyişinden bu yönüyle ayrılır.', outcome: 'Garip ve İkinci Yeni şiir anlayışlarını karşılaştırır.', source: 'modernPoetry' },

  // AYT Tarih — 25 özgün soru
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: '3 Kasım 1839’da ilan edilen Tanzimat Fermanı’nda aşağıdaki konulardan hangisi doğrudan güvence altına alınmaya çalışılmıştır?', options: ['Padişahlığın kaldırılması', 'Can, mal ve namus güvenliği', 'Çok partili siyasal yaşam', 'Kadınlara seçme ve seçilme hakkı', 'Cumhuriyet yönetimine geçilmesi'], correctIndex: 1, explanation: 'Tanzimat Fermanı can, mal ve namus güvenliği; vergilerin düzenlenmesi ve askerlik yükümlülüğünün belirli kurallara bağlanması gibi güvenceler getirmeyi amaçladı.', outcome: 'Tanzimat Fermanı’nın temel hukukî ve idarî hedeflerini açıklar.', source: 'tanzimatHistory' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Orta', stem: '1856 Islahat Fermanı’nın öne çıkan hedefi aşağıdakilerden hangisidir?', options: ['Yeniçeri Ocağını yeniden kurmak', 'Meclis-i Mebusanı kapatmak', 'Gayrimüslim tebaanın hukukî statüsünde Müslümanlarla eşitliği güçlendirmek', 'Osmanlı Devleti’ni federal bir yönetime dönüştürmek', 'Saltanatı kaldırmak'], correctIndex: 2, explanation: 'Islahat Fermanı, özellikle gayrimüslim tebaanın vatandaşlık hukuku bakımından Müslümanlarla eşitliğini genişletmeyi ve yabancı devletlerin iç işlerine müdahalesini sınırlamayı amaçladı.', outcome: 'Islahat Fermanı’nın Tanzimat sürecindeki yerini değerlendirir.', source: 'islahat' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: 'Osmanlı Devleti’nin ilk anayasası olan Kânûn-ı Esâsî hangi yıl ilan edilmiştir?', options: ['1808', '1839', '1856', '1876', '1908'], correctIndex: 3, explanation: 'Kânûn-ı Esâsî, II. Abdülhamid döneminde 1876’da ilan edilmiş ve I. Meşrutiyet’in anayasal temelini oluşturmuştur.', outcome: 'Osmanlı anayasal gelişmelerini kronolojik sıraya koyar.', source: 'kanuniEsasi' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: 'II. Meşrutiyet’in 1908’de yeniden ilan edilmesinin doğrudan siyasal sonucu aşağıdakilerden hangisidir?', options: ['Meclis-i Mebusanın yeniden açılması ve anayasal yönetimin tekrar işlerlik kazanması', 'Saltanatın kaldırılması', 'Cumhuriyetin ilan edilmesi', 'Halifeliğin kaldırılması', 'Osmanlı Devleti’nin I. Dünya Savaşı’ndan çekilmesi'], correctIndex: 0, explanation: 'II. Meşrutiyet’in ilanıyla 1876 Anayasası yeniden yürürlüğe kondu ve Meclis-i Mebusan yeniden toplandı.', outcome: 'II. Meşrutiyet’in siyasal sonuçlarını açıklar.', source: 'mesrutiyet' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Orta', stem: '1912-1913 Balkan Savaşları sonunda Osmanlı Devleti’nin Avrupa’daki topraklarıyla ilgili hangi gelişme yaşanmıştır?', options: ['Balkanların tamamı Osmanlı yönetiminde kalmıştır.', 'Osmanlı Devleti Avrupa’daki bütün topraklarını kaybetmiştir.', 'Edirne ve Doğu Trakya dâhil bütün Rumeli toprakları kalıcı olarak geri alınmıştır.', 'Osmanlı Devleti Balkanlarda yeni topraklar kazanmıştır.', 'Doğu Trakya dışında Avrupa’daki toprakların büyük bölümü kaybedilmiştir.'], correctIndex: 4, explanation: 'Balkan Savaşları sonunda Osmanlı Devleti, Doğu Trakya’daki varlığını korurken Avrupa’daki topraklarının büyük bölümünü kaybetmiştir.', outcome: 'Balkan Savaşlarının Osmanlı Devleti’nin toprak bütünlüğüne etkisini yorumlar.', source: 'balkanWars' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: 'Osmanlı Devleti, Birinci Dünya Savaşı’nda hangi devletler grubunda yer almıştır?', options: ['İtilaf Devletleri', 'Merkezî Devletler', 'Bağlantısız Devletler', 'Balkan Antantı', 'Milletler Cemiyeti'], correctIndex: 1, explanation: 'Osmanlı Devleti, Almanya ve Avusturya-Macaristan’ın yanında Merkezî Devletler safında savaşa katılmıştır.', outcome: 'Birinci Dünya Savaşı’ndaki blokları ve Osmanlı’nın konumunu tanır.', source: 'worldWarOne' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Orta', stem: '30 Ekim 1918 tarihli Mondros Ateşkes Antlaşması’nın 7. maddesi İtilaf Devletlerine hangi imkânı tanımıştır?', options: ['Osmanlı ordusunu yeniden kurma', 'Osmanlı Meclisini seçime götürme', 'Güvenliklerini tehdit eden bir durum ortaya çıktığında stratejik gördükleri yerleri işgal etme', 'Osmanlı Devleti’ni Milletler Cemiyetine üye yapma', 'Boğazları Osmanlı denetimine bırakma'], correctIndex: 2, explanation: 'Mondros’un 7. maddesi, İtilaf Devletlerine güvenliklerini tehdit eden bir durum ortaya çıkarsa stratejik bölgeleri işgal etme gerekçesi sundu; işgallerin hukukî dayanağı olarak kullanıldı.', outcome: 'Mondros Ateşkesi’nin işgallere zemin hazırlayan hükümlerini analiz eder.', source: 'mondros' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: 'Amasya Genelgesi’nde Millî Mücadele’nin gerekçesi, amacı ve yöntemi bakımından öne çıkan temel düşünce hangisidir?', options: ['Milletin bağımsızlığını yine milletin azim ve kararının kurtaracağı', 'Kurtuluşun yalnızca yabancı bir devletin mandasıyla mümkün olduğu', 'Saltanatın koşulsuz güçlendirilmesi gerektiği', 'Anadolu’daki bütün yerel direnişlerin sona erdirilmesi', 'Millî irade yerine işgal kuvvetlerinin kararlarının esas alınması'], correctIndex: 0, explanation: 'Amasya Genelgesi, vatanın bütünlüğü ve milletin bağımsızlığının tehlikede olduğunu belirtmiş; kurtuluşun milletin azim ve kararıyla sağlanacağını ilan etmiştir.', outcome: 'Amasya Genelgesi’nin Millî Mücadele açısından önemini açıklar.', source: 'ataturk' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Orta', stem: 'Erzurum Kongresi’nin toplanış biçimi bölgesel olmasına rağmen aldığı kararların millî nitelik taşıdığını gösteren örnek hangisidir?', options: ['Yalnız Doğu Anadolu’daki bir şehrin belediye yönetimini düzenlemesi', 'Manda yönetimini kesin olarak kabul etmesi', 'Bütün ulusal direniş cemiyetlerini dağıtması', 'Vatanın bir bütün olduğu ve parçalanamayacağı ilkesini benimsemesi', 'Saltanatın kaldırıldığını ilan etmesi'], correctIndex: 3, explanation: 'Erzurum Kongresi bölgesel bir katılımla toplanmış olsa da vatanın bölünmezliği, manda ve himayenin reddi ve millî irade gibi ülke genelini ilgilendiren kararlar almıştır.', outcome: 'Erzurum Kongresi’nin yerel ve ulusal yönlerini karşılaştırır.', source: 'ataturk' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Orta', stem: 'Sivas Kongresi’nin Millî Mücadele teşkilatlanmasına en önemli katkılarından biri aşağıdakilerden hangisidir?', options: ['İlk Osmanlı anayasasını kabul etmesi', 'Bütün millî cemiyetleri Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti adı altında birleştirmesi', 'Saltanatı kaldırması', 'Lozan Barış Antlaşması’nı imzalaması', 'Türkiye’yi NATO’ya üye yapması'], correctIndex: 1, explanation: 'Sivas Kongresi’nde bölgesel direniş cemiyetleri tek çatı altında birleştirilmiş, Heyet-i Temsiliye’nin yetki ve temsil alanı genişletilmiştir.', outcome: 'Sivas Kongresi’nin teşkilatlanma sürecindeki rolünü değerlendirir.', source: 'ataturk' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: 'Misakımillî kararları hangi meclis tarafından kabul edilmiştir?', options: ['Birinci TBMM', 'Ayan Meclisi', 'Son Osmanlı Meclis-i Mebusanı', 'Temsil Heyeti', 'Meclis-i Vâlâ'], correctIndex: 2, explanation: 'Misakımillî, son Osmanlı Meclis-i Mebusanında 28 Ocak 1920’de kabul edilmiş, 17 Şubat 1920’de kamuoyuna duyurulmuştur.', outcome: 'Misakımillî kararlarının kabul edildiği kurumu ve tarihini bilir.', source: 'misak' },
  { subject: 'tarih', topicId: 'ayt-tar1-1', topicLabel: 'Tarih-1: Osmanlı Yenileşmesi ve Millî Mücadele', difficulty: 'Kolay', stem: 'Türkiye Büyük Millet Meclisi hangi tarihte açılmıştır?', options: ['19 Mayıs 1919', '23 Nisan 1920', '30 Ağustos 1922', '29 Ekim 1923', '3 Mart 1924'], correctIndex: 1, explanation: 'Türkiye Büyük Millet Meclisi 23 Nisan 1920’de Ankara’da açılmıştır. Açılış, millî egemenliğe dayalı yeni siyasal yapının kurumsallaşmasında dönüm noktasıdır.', outcome: 'TBMM’nin açılış tarihini ve tarihsel önemini açıklar.', source: 'tbmm' },

  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Kolay', stem: 'Ankara, Türkiye Cumhuriyeti’nin başkenti olarak hangi tarihte kabul edilmiştir?', options: ['23 Nisan 1920', '24 Temmuz 1923', '29 Ekim 1923', '13 Ekim 1923', '3 Mart 1924'], correctIndex: 3, explanation: 'Ankara, 13 Ekim 1923’te çıkarılan kanunla başkent ilan edilmiştir; Cumhuriyet’in ilanından önce gerçekleşmiştir.', outcome: 'Cumhuriyet’in kuruluş dönemindeki gelişmeleri kronolojik olarak sıralar.', source: 'ataturk' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: 'Sakarya Meydan Muharebesi’nin kazanılmasının ardından Mustafa Kemal Paşa’ya TBMM tarafından hangi unvan ve rütbe verilmiştir?', options: ['Başöğretmen ve mareşal', 'Gazi unvanı ve mareşal rütbesi', 'Başkomutan ve paşa unvanı', 'İstiklal madalyası ve başbakanlık', 'Cumhurbaşkanı unvanı ve mareşal rütbesi'], correctIndex: 1, explanation: 'Sakarya Zaferi’nin ardından TBMM, Mustafa Kemal Paşa’ya 19 Eylül 1921’de gazilik unvanı ve mareşal rütbesi vermiştir.', outcome: 'Sakarya Meydan Muharebesi’nin siyasal ve askerî sonuçlarını açıklar.', source: 'ataturk' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Kolay', stem: 'Büyük Taarruz hangi tarihte başlamıştır?', options: ['23 Ağustos 1921', '11 Ekim 1922', '26 Ağustos 1922', '24 Temmuz 1923', '30 Ekim 1918'], correctIndex: 2, explanation: 'Büyük Taarruz 26 Ağustos 1922’de başlamış, 30 Ağustos’ta Başkomutanlık Meydan Muharebesi’nin kazanılmasıyla kesin sonuca ulaşmıştır.', outcome: 'Millî Mücadele’nin askerî safhasındaki temel tarihleri bilir.', source: 'ataturk' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: '11 Ekim 1922’de imzalanan Mudanya Mütarekesi’nin temel işlevi aşağıdakilerden hangisidir?', options: ['Silahlı çatışmaları sona erdirerek barış görüşmelerinin önünü açmak', 'Osmanlı Devleti’ni Birinci Dünya Savaşı’na sokmak', 'Saltanatı yeniden güçlendirmek', 'Türkiye’nin Milletler Cemiyetine üyeliğini sağlamak', 'Boğazları süresiz olarak uluslararası yönetime bırakmak'], correctIndex: 0, explanation: 'Mudanya Mütarekesi, Türk-Yunan askerî çatışmasını sona erdirmiş ve Doğu Trakya’nın savaş yapılmadan teslimine ilişkin düzenlemeyi kurarak Lozan görüşmelerine zemin hazırlamıştır.', outcome: 'Mudanya Mütarekesi ile Lozan arasındaki ilişkiyi açıklar.', source: 'mudanya' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: '24 Temmuz 1923’te imzalanan Lozan Barış Antlaşması’nın Türkiye açısından temel sonuçlarından biri hangisidir?', options: ['Kapitülasyonların kalıcı hâle getirilmesi', 'Osmanlı Devleti’nin yeniden kurulması', 'Türkiye’nin bağımsızlığının uluslararası alanda tanınması ve kapitülasyonların kaldırılması', 'Boğazların tümüyle yabancı bir devlete bırakılması', 'Saltanatın yeniden yürürlüğe konulması'], correctIndex: 2, explanation: 'Lozan Antlaşması, Türkiye’nin bağımsızlığını uluslararası alanda tanımış ve kapitülasyonları kaldırmıştır. Antlaşma yeni devletin egemenlik haklarının kabulünde temel bir aşamadır.', outcome: 'Lozan Antlaşması’nın egemenlik ve bağımsızlık bakımından önemini yorumlar.', source: 'lozan' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Kolay', stem: 'Halifelik hangi tarihte kaldırılmıştır?', options: ['29 Ekim 1923', '3 Mart 1924', '1 Kasım 1922', '1 Kasım 1928', '20 Temmuz 1936'], correctIndex: 1, explanation: 'Halifelik, 3 Mart 1924’te kabul edilen kanunla kaldırılmıştır. Aynı gün eğitim ve öğretimin birleştirilmesine ilişkin düzenleme de yapılmıştır.', outcome: 'Cumhuriyet’in ilk yıllarındaki temel siyasal reformları tarihlendirir.', source: 'reforms' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Kolay', stem: 'Tevhid-i Tedrisat Kanunu’nun temel amacı aşağıdakilerden hangisidir?', options: ['Eğitim kurumlarını ortak bir merkezî yönetim altında toplayarak öğretimde birliği sağlamak', 'Üniversite eğitimini tamamen kaldırmak', 'Yabancı okulların tamamını ülke dışına taşımak', 'Eğitim dilini yalnızca Fransızca yapmak', 'Karma eğitimi yasaklamak'], correctIndex: 0, explanation: '3 Mart 1924 tarihli Tevhid-i Tedrisat Kanunu, eğitim kurumlarını Maarif Vekâletine bağlayarak eğitim-öğretimde birlik ve merkezî koordinasyon sağlamayı amaçlamıştır.', outcome: 'Tevhid-i Tedrisat Kanunu’nun eğitim sistemindeki etkisini açıklar.', source: 'reforms' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Kolay', stem: 'Türk harflerinin kabulüne ilişkin kanun hangi tarihte kabul edilmiştir?', options: ['3 Mart 1924', '29 Ekim 1923', '1 Kasım 1928', '20 Temmuz 1936', '10 Kasım 1938'], correctIndex: 2, explanation: 'Türk Harflerinin Kabul ve Tatbiki Hakkında Kanun 1 Kasım 1928’de kabul edilmiştir; Latin esaslı yeni Türk alfabesi bu düzenlemeyle resmî olarak benimsenmiştir.', outcome: 'Harf İnkılabı’nın tarihini ve amacını açıklar.', source: 'alphabet' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: '20 Temmuz 1936’da imzalanan Montrö Boğazlar Sözleşmesi’nin Türkiye açısından en önemli sonucu hangisidir?', options: ['Boğazların yönetiminin Milletler Cemiyetine devredilmesi', 'Boğazlar üzerindeki Türkiye egemenliğinin güçlenmesi ve geçiş rejiminin yeniden düzenlenmesi', 'Kapitülasyonların tekrar yürürlüğe girmesi', 'Türkiye’nin Boğazlardan asker geçirmesinin tamamen yasaklanması', 'Boğazların yalnızca ticaret gemilerine kapatılması'], correctIndex: 1, explanation: 'Montrö Sözleşmesi, Boğazlar rejimini Türkiye’nin güvenliğini gözeterek yeniden düzenlemiş ve Türkiye’nin Boğazlar üzerindeki egemenliğini teyit etmiştir.', outcome: 'Montrö Sözleşmesi’nin dış politika ve egemenlik bakımından önemini değerlendirir.', source: 'montreux' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: 'Türkiye, Milletler Cemiyetine hangi yıl üye olmuştur?', options: ['1920', '1923', '1928', '1932', '1939'], correctIndex: 3, explanation: 'Türkiye, uluslararası iş birliği ve kolektif güvenlik yaklaşımının bir parçası olarak 1932’de Milletler Cemiyetine üye olmuştur.', outcome: 'Türkiye’nin iki savaş arası dönemdeki çok taraflı dış politikasını tanır.', source: 'league' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: '9 Şubat 1934’te imzalanan Balkan Antantı’nın kurucu üyeleri arasında aşağıdakilerden hangisi yer almaz?', options: ['Türkiye', 'Yunanistan', 'Romanya', 'Yugoslavya', 'Bulgaristan'], correctIndex: 4, explanation: 'Balkan Antantı Türkiye, Yunanistan, Romanya ve Yugoslavya arasında kurulmuştur. Bulgaristan antanta katılmamıştır.', outcome: 'Balkan Antantı’nın katılımcılarını ve bölgesel amacını tanır.', source: 'balkanPact' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Orta', stem: '1937 tarihli Sadâbâd Paktı’nda Türkiye ile birlikte yer alan devletler aşağıdakilerin hangisinde doğru verilmiştir?', options: ['İran, Irak ve Afganistan', 'Yunanistan, Romanya ve Yugoslavya', 'Almanya, İtalya ve Japonya', 'İngiltere, Fransa ve Sovyetler Birliği', 'Bulgaristan, Arnavutluk ve Macaristan'], correctIndex: 0, explanation: 'Sadâbâd Paktı, Türkiye, İran, Irak ve Afganistan arasında imzalanmıştır. Yakın Doğu’da saldırmazlık ve bölgesel iş birliği hedeflemiştir.', outcome: 'Sadâbâd Paktı’nın taraflarını ve dış politika hedefini açıklar.', source: 'saadabad' },
  { subject: 'tarih', topicId: 'ayt-tar2-1', topicLabel: 'Tarih-2: Dünya Tarihi ve Türk Dış Politikası', difficulty: 'Kolay', stem: 'Türkiye, NATO’ya hangi yıl üye olmuştur?', options: ['1932', '1939', '1945', '1949', '1952'], correctIndex: 4, explanation: 'Türkiye, Kore Savaşı sonrasındaki güvenlik arayışları ve başvuru sürecinin ardından 1952’de NATO’ya üye olmuştur.', outcome: 'Türkiye’nin Soğuk Savaş dönemindeki güvenlik tercihini tarihlendirir.', source: 'nato' },
];

const toQuestion = (draft: Draft, index: number): Question => {
  const subjectPrefix = draft.subject === 'edebiyat' ? 'edb' : 'tar';
  const subjectIndex = DRAFTS.slice(0, index + 1).filter((item) => item.subject === draft.subject).length;
  const id = `q-ayt-${subjectPrefix}-nr-${String(subjectIndex).padStart(2, '0')}`;
  return {
    id,
    track: 'YKS-AYT',
    subject: draft.subject,
    topicId: draft.topicId,
    topicLabel: draft.topicLabel,
    difficulty: draft.difficulty,
    stem: draft.stem,
    options: draft.options,
    correctIndex: draft.correctIndex,
    explanation: draft.explanation,
    learningOutcomes: [draft.outcome],
    assessmentSkills: ['kavram bilgisi', 'tarihsel/edebî ilişki kurma', 'yorumlama'],
    source: { ...SOURCES[draft.source] },
    reviewStatus: 'pending',
    verification: {
      status: 'needs-review',
      note: 'Özgün NetRota soru taslağıdır. Kaynak karşılaştırması ve cevap anahtarı ilk kontrolden geçirilmiştir; öğrenciye açılmadan önce bağımsız alan uzmanı doğrulaması ve editör onayı gerekir.',
    },
  };
};

export const AYT_HUMANITIES_QUESTIONS: Question[] = DRAFTS.map(toQuestion);
