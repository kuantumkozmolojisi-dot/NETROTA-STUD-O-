import type { Question, TestPreset } from '../types';
import { EXPANSION_QUESTIONS } from './expansionQuestions';
import { AUTHOR_WORK_QUESTIONS } from './authorWorkQuestions';

export const QUESTION_BANK: Question[] = [
  // ================= YKS-TYT MATEMATİK =================
  {
    id: 'q-tyt-mat-1',
    track: 'YKS-TYT',
    subject: 'matematik',
    topicId: 'tyt-mat-1',
    topicLabel: 'Temel Kavramlar',
    difficulty: 'Kolay',
    stem: 'İki basamaklı ab ve ba doğal sayıları için ab − ba = 54 olduğuna göre, a + b toplamının alabileceği en büyük değer kaçtır?',
    options: ['12', '13', '14', '15', '16'],
    correctIndex: 0,
    explanation: 'ab − ba = 9(a − b) = 54 olduğundan a − b = 6 olur. Toplamı en büyük yapmak için a = 9 ve b = 3 seçilir. Böylece a + b = 12 bulunur.',
  },
  {
    id: 'q-tyt-mat-2',
    track: 'YKS-TYT',
    subject: 'matematik',
    topicId: 'tyt-mat-2',
    topicLabel: 'Problemler',
    difficulty: 'Orta',
    stem: 'Bir mağazada bir ürünün etiket fiyatı üzerinden önce %20 indirim yapılıyor. İndirimli fiyat üzerinden %25 zam yapıldığında ürünün son fiyatı 300 TL oluyor. Buna göre ürünün ilk etiket fiyatı kaç TL’dir?',
    options: ['250', '280', '300', '320', '350'],
    correctIndex: 2,
    explanation: 'İlk fiyata 100x diyelim. %20 indirim sonrası fiyat 80x olur. 80x’in %25’i 20x’tir. %25 zam yapıldığında son fiyat 80x + 20x = 100x olur. Son fiyat 300 TL olduğuna göre ilk fiyat da 300 TL’dir.',
  },
  {
    id: 'q-tyt-mat-3',
    track: 'YKS-TYT',
    subject: 'matematik',
    topicId: 'tyt-mat-2',
    topicLabel: 'Hız Problemleri',
    difficulty: 'Orta',
    stem: 'Aralarında 360 km mesafe bulunan A ve B şehirlerinden aynı anda birbirine doğru hareket eden iki araçtan birinin hızı 50 km/sa, diğerinin hızı 70 km/sa’tir. Bu iki araç kaç saat sonra karşılaşır?',
    options: ['2', '2,5', '3', '3,5', '4'],
    correctIndex: 2,
    explanation: 'Zıt yönlü hareket eden iki aracın karşılaşma süresi t = Yol / (v₁ + v₂) formülü ile bulunur. t = 360 / (50 + 70) = 360 / 120 = 3 saat.',
  },
  {
    id: 'q-tyt-mat-4',
    track: 'YKS-TYT',
    subject: 'matematik',
    topicId: 'tyt-mat-3',
    topicLabel: 'Fonksiyonlar',
    difficulty: 'Orta',
    stem: 'f(x) = 3x − 5 ve g(x) = x + 4 fonksiyonları veriliyor. Buna göre (f ∘ g)(2) değeri kaçtır?',
    options: ['11', '13', '15', '17', '19'],
    correctIndex: 1,
    explanation: 'Önce g(2) = 2 + 4 = 6 bulunur. Ardından f(6) = 3·6 − 5 = 18 − 5 = 13 olarak hesaplanır.',
  },
  {
    id: 'q-tyt-mat-5',
    track: 'YKS-TYT',
    subject: 'matematik',
    topicId: 'tyt-mat-1',
    topicLabel: 'Sayı Problemleri',
    difficulty: 'Zor',
    stem: 'Bir sınıftaki öğrenciler sıralara ikişerli otururlarsa 7 öğrenci ayakta kalıyor. Üçerli otururlarsa 2 sıra boş kalıyor. Buna göre bu sınıfta kaç öğrenci vardır?',
    options: ['29', '31', '33', '35', '37'],
    correctIndex: 2,
    explanation: 'Sıra sayısına x diyelim. İkişerli oturuşta öğrenci sayısı 2x + 7, üçerli oturuşta 3(x − 2) olur. 2x + 7 = 3x − 6 ⇒ x = 13 sıra. Öğrenci sayısı 2·13 + 7 = 33 olur.',
  },
  {
    id: 'q-tyt-mat-6',
    track: 'YKS-TYT',
    subject: 'matematik',
    topicId: 'tyt-mat-3',
    topicLabel: 'Polinomlar',
    difficulty: 'Kolay',
    stem: 'P(x) = 2x³ − x² + 4x − 3 polinomunun (x − 1) ile bölümünden kalan kaçtır?',
    options: ['0', '1', '2', '3', '4'],
    correctIndex: 2,
    explanation: 'x − 1 = 0 ⇒ x = 1 değeri polinomda yerine yazılır: P(1) = 2(1) − 1 + 4 − 3 = 2.',
  },

  // ================= YKS-TYT TÜRKÇE =================
  {
    id: 'q-tyt-tr-1',
    track: 'YKS-TYT',
    subject: 'turkce',
    topicId: 'tyt-tr-1',
    topicLabel: 'Cümlede Anlam',
    difficulty: 'Kolay',
    stem: 'Aşağıdaki cümlelerin hangisinde amaç-sonuç ilişkisi vardır?',
    options: [
      'Yağmur yağdığı için maç yarıda kaldı.',
      'Sınavı kazanmak üzere her sabah erken kalkıyor.',
      'Düzenli uyuduğundan gün boyu dinç hissediyor.',
      'Yol kapalı olduğundan farklı bir güzergâh seçtik.',
      'Çok okuduğu için kelime dağarcığı oldukça geniş.',
    ],
    correctIndex: 1,
    explanation: '"Sınavı kazanmak üzere" ifadesi eylemin amacını bildirir; henüz gerçekleşmemiş bir hedef söz konusudur. Diğer şıklarda neden-sonuç ilişkisi vardır.',
  },
  {
    id: 'q-tyt-tr-2',
    track: 'YKS-TYT',
    subject: 'turkce',
    topicId: 'tyt-tr-2',
    topicLabel: 'Paragrafta Ana Düşünce',
    difficulty: 'Orta',
    passage: 'Bir öğrencinin saatlerce masada oturması verimli çalıştığı anlamına gelmez. Gerçek ilerleme, hangi konuda eksiğinin olduğunu doğru tespit edip o eksik üzerine odaklı tekrarlar yapmakla sağlanır. Aksi hâlde çözülen yüzlerce soru yalnızca zaman kaybına ve gereksiz yorgunluğa yol açar.',
    stem: 'Bu parçada asıl vurgulanmak istenen düşünce aşağıdakilerden hangisidir?',
    options: [
      'Her gün mutlaka en az beş saat ders çalışılmalıdır.',
      'Soru çözmek, konu çalışmaktan her zaman daha etkilidir.',
      'Verimli çalışma, süreden çok eksiklerin bilinçli şekilde giderilmesine bağlıdır.',
      'Öğrenciler yalnızca zor sorulardan oluşan kaynakları tercih etmelidir.',
      'Sabah saatlerinde yapılan tekrarlar daha kalıcı olur.',
    ],
    correctIndex: 2,
    explanation: 'Paragrafta uzun süre oturmanın değil, eksik konuyu tespit edip odaklı tekrar yapmanın gerçek ilerleme getirdiği vurgulanmaktadır.',
  },
  {
    id: 'q-tyt-tr-3',
    track: 'YKS-TYT',
    subject: 'turkce',
    topicId: 'tyt-tr-3',
    topicLabel: 'Yazım Kuralları',
    difficulty: 'Orta',
    stem: 'Aşağıdaki cümlelerin hangisinde "de / da"nın yazımıyla ilgili bir yanlışlık yapılmıştır?',
    options: [
      'Bu konuyu da haftalık programa ekledik.',
      'Toplantıda önemli kararlar alındı.',
      'Kütüphane de sessizce ders çalışan öğrenciler vardı.',
      'Yeni kitapları çantama koydum, evde unutmayayım.',
      'Deneme analizi yapmak netleri hızla artırır da.',
    ],
    correctIndex: 2,
    explanation: '"Kütüphane de" ifadesindeki "de" bulunma hâl ekidir ve bitişik yazılmalıdır ("Kütüphanede"). Cümleden çıkarıldığında anlam bozulur.',
  },
  {
    id: 'q-tyt-tr-4',
    track: 'YKS-TYT',
    subject: 'turkce',
    topicId: 'tyt-tr-3',
    topicLabel: 'Noktalama İşaretleri',
    difficulty: 'Zor',
    stem: 'Sıralı cümlelerin kendi içinde virgül bulunduğunda bu cümleleri birbirinden ayırmak için hangi noktalama işareti kullanılır?',
    options: ['İki nokta (:)', 'Üç nokta (...)', 'Noktalı virgül (;)', 'Kısa çizgi (-)', 'Kesme işareti (\')'],
    correctIndex: 2,
    explanation: 'Ögeleri arasında virgül bulunan sıralı cümleleri birbirinden ayırmak için noktalı virgül (;) kullanılır.',
  },
  {
    id: 'q-tyt-tr-5',
    track: 'YKS-TYT',
    subject: 'turkce',
    topicId: 'tyt-tr-1',
    topicLabel: 'Sözcükte Anlam',
    difficulty: 'Kolay',
    stem: '"Yazarın son romanı, okuyucuyu daha ilk sayfadan içine çekiyor." cümlesindeki altı çizili "içine çekmek" sözüyle anlatılmak istenen nedir?',
    options: [
      'Anlaşılması güç bir dil kullanmak',
      'Okuyucuda güçlü bir ilgi ve merak uyandırmak',
      'Kısa bölümler hâlinde yazılmış olmak',
      'Gerçek yaşam olaylarını birebir aktarmak',
      'Eleştirmenlerden olumsuz yorum almak',
    ],
    correctIndex: 1,
    explanation: '"İçine çekmek" deyimi burada eserin okuyucunun ilgisini güçlü biçimde yakalaması ve sürükleyici olması anlamında kullanılmıştır.',
  },

  // ================= YKS-TYT FİZİK =================
  {
    id: 'q-tyt-fiz-1',
    track: 'YKS-TYT',
    subject: 'fizik',
    topicId: 'tyt-fiz-1',
    topicLabel: 'Newton Yasaları',
    difficulty: 'Kolay',
    stem: 'Sürtünmesiz yatay düzlemde duran 4 kg kütleli cisme 20 N büyüklüğünde net yatay kuvvet uygulanıyor. Cismin kazanacağı ivme kaç m/s²’dir?',
    options: ['2', '4', '5', '8', '10'],
    correctIndex: 2,
    explanation: 'Newton’un ikinci yasasına göre F_net = m · a ⇒ 20 = 4 · a ⇒ a = 5 m/s² bulunur.',
  },
  {
    id: 'q-tyt-fiz-2',
    track: 'YKS-TYT',
    subject: 'fizik',
    topicId: 'tyt-fiz-2',
    topicLabel: 'Elektrik Devreleri',
    difficulty: 'Orta',
    stem: 'Potansiyel farkı 24 V olan bir üretece 6 Ω ve 6 Ω değerinde iki direnç paralel olarak bağlanıyor. Devredeki ana kol akımı kaç amperdir?',
    options: ['2', '4', '6', '8', '12'],
    correctIndex: 3,
    explanation: 'Paralel bağlı iki 6 Ω direncin eşdeğer direnci R_eş = 6 / 2 = 3 Ω’dur. Ohm yasasından I = V / R_eş = 24 / 3 = 8 A bulunur.',
  },
  {
    id: 'q-tyt-fiz-3',
    track: 'YKS-TYT',
    subject: 'fizik',
    topicId: 'tyt-fiz-1',
    topicLabel: 'Hareket Grafikleri',
    difficulty: 'Orta',
    stem: 'Hız-zaman grafiğinin altında kalan alan aşağıdakilerden hangisini verir?',
    options: ['İvme', 'Yer değiştirme', 'Net kuvvet', 'Ağırlık', 'Güç'],
    correctIndex: 1,
    explanation: 'Hız-zaman (v-t) grafiğinde eğim ivmeyi, eksen ile grafik arasında kalan alan ise yer değiştirmeyi (Δx) verir.',
  },
  {
    id: 'q-tyt-fiz-4',
    track: 'YKS-TYT',
    subject: 'fizik',
    topicId: 'tyt-fiz-2',
    topicLabel: 'Optik',
    difficulty: 'Kolay',
    stem: 'Düzlem ayna önüne konulan bir cismin görüntüsüyle ilgili aşağıdaki ifadelerden hangisi doğrudur?',
    options: [
      'Gerçektir ve cisme göre terstir.',
      'Boyu cismin boyundan her zaman büyüktür.',
      'Sanaldır, düzdür ve cisimle aynı boydadır.',
      'Cisim aynaya yaklaştıkça görüntü aynadan uzaklaşır.',
      'Yalnızca belirli uzaklıklarda oluşur.',
    ],
    correctIndex: 2,
    explanation: 'Düzlem aynada oluşan görüntü her zaman sanal (zahiri), düz, aynaya simetrik ve cismin boyuna eşittir.',
  },

  // ================= YKS-TYT KİMYA =================
  {
    id: 'q-tyt-kim-1',
    track: 'YKS-TYT',
    subject: 'kimya',
    topicId: 'tyt-kim-1',
    topicLabel: 'Atom Yapısı',
    difficulty: 'Kolay',
    stem: 'Nötr hâlde 17 protonu ve 18 nötronu bulunan bir klor atomunun kütle numarası kaçtır?',
    options: ['17', '18', '34', '35', '36'],
    correctIndex: 3,
    explanation: 'Kütle numarası (nükleon sayısı) proton ve nötron sayılarının toplamına eşittir: 17 + 18 = 35.',
  },
  {
    id: 'q-tyt-kim-2',
    track: 'YKS-TYT',
    subject: 'kimya',
    topicId: 'tyt-kim-2',
    topicLabel: 'Mol Kavramı',
    difficulty: 'Orta',
    stem: 'Normal koşullarda (0 °C, 1 atm) 11,2 L hacim kaplayan ideal CO₂ gazı kaç moldür?',
    options: ['0,25', '0,5', '1', '1,5', '2'],
    correctIndex: 1,
    explanation: 'Normal koşullarda 1 mol gaz 22,4 L hacim kaplar. Buna göre n = 11,2 / 22,4 = 0,5 mol olur.',
  },
  {
    id: 'q-tyt-kim-3',
    track: 'YKS-TYT',
    subject: 'kimya',
    topicId: 'tyt-kim-2',
    topicLabel: 'Zayıf Etkileşimler',
    difficulty: 'Orta',
    stem: 'Aşağıdaki moleküllerden hangisi kendi molekülleri arasında hidrojen bağı oluşturabilir?',
    options: ['CH₄', 'CO₂', 'H₂O', 'O₂', 'CCl₄'],
    correctIndex: 2,
    explanation: 'Hidrojen bağı, F, O veya N atomlarına doğrudan bağlı hidrojen atomu içeren moleküller arasında oluşur. H₂O bu koşulu sağlar.',
  },

  // ================= YKS-TYT BİYOLOJİ =================
  {
    id: 'q-tyt-biy-1',
    track: 'YKS-TYT',
    subject: 'biyoloji',
    topicId: 'tyt-biy-1',
    topicLabel: 'Hücre Organelleri',
    difficulty: 'Kolay',
    stem: 'Aşağıdaki organellerden hangisi çift zarlıdır ve oksijenli solunumla ATP üretiminin büyük bölümünü gerçekleştirir?',
    options: ['Ribozom', 'Golgi aygıtı', 'Mitokondri', 'Lizozom', 'Sentrozom'],
    correctIndex: 2,
    explanation: 'Mitokondri çift zarlı olup kendi DNA’sına sahiptir ve hücresel oksijenli solunumla ATP sentezinin merkezidir.',
  },
  {
    id: 'q-tyt-biy-2',
    track: 'YKS-TYT',
    subject: 'biyoloji',
    topicId: 'tyt-biy-1',
    topicLabel: 'Enzimler',
    difficulty: 'Orta',
    stem: 'Enzimlerle ilgili aşağıdakilerden hangisi doğrudur?',
    options: [
      'Tepkime sonunda miktarları azalarak tükenirler.',
      'Tepkimenin aktivasyon enerjisini düşürerek tepkimeyi hızlandırırlar.',
      'Yapıları yalnızca karbonhidratlardan oluşur.',
      'Tepkimenin denge sabitini ve ürün çeşidini değiştirirler.',
      'Sadece hücre dışında çalışabilirler.',
    ],
    correctIndex: 1,
    explanation: 'Enzimler biyolojik katalizörlerdir; aktivasyon enerjisini düşürür ve tepkime sonunda değişmeden çıkarlar.',
  },

  // ================= YKS-TYT TARİH & COĞRAFYA =================
  {
    id: 'q-tyt-tar-1',
    track: 'YKS-TYT',
    subject: 'tarih',
    topicId: 'tyt-tar-1',
    topicLabel: 'İnkılap Tarihi',
    difficulty: 'Kolay',
    stem: '"Milletin bağımsızlığını yine milletin azim ve kararı kurtaracaktır." maddesi hangi belge ile ilk kez ilan edilmiştir?',
    options: ['Havza Genelgesi', 'Amasya Genelgesi', 'Erzurum Kongresi', 'Sivas Kongresi', 'Misak-ı Millî'],
    correctIndex: 1,
    explanation: 'Kurtuluş Savaşı’nın amaç, gerekçe ve yöntemini belirleyen bu ünlü madde 22 Haziran 1919 tarihli Amasya Genelgesi’nde yer almıştır.',
  },
  {
    id: 'q-tyt-tar-2',
    track: 'YKS-TYT',
    subject: 'tarih',
    topicId: 'tyt-tar-1',
    topicLabel: 'Kongreler Dönemi',
    difficulty: 'Orta',
    stem: 'Toplanış bakımından bölgesel, aldığı kararlar bakımından ulusal olan kongre aşağıdakilerden hangisidir?',
    options: ['Balıkesir Kongresi', 'Alaşehir Kongresi', 'Erzurum Kongresi', 'Pozantı Kongresi', 'Edirne Kongresi'],
    correctIndex: 2,
    explanation: 'Erzurum Kongresi Doğu illerini temsilen toplanmış olmasına rağmen tüm yurdu ilgilendiren ulusal kararlar almıştır.',
  },
  {
    id: 'q-tyt-cog-1',
    track: 'YKS-TYT',
    subject: 'cografya',
    topicId: 'tyt-cog-1',
    topicLabel: 'İklim ve Yer Şekilleri',
    difficulty: 'Kolay',
    stem: 'İzohips (eş yükselti) haritalarında eğrilerin birbirine çok yaklaştığı bir yamaç için aşağıdakilerden hangisi kesinlikle söylenebilir?',
    options: [
      'Bitki örtüsü gürdür.',
      'Eğim fazladır.',
      'Sıcaklık ortalaması yüksektir.',
      'Karstik arazi yaygındır.',
      'Akarsu menderes oluşturur.',
    ],
    correctIndex: 1,
    explanation: 'İzohipslerin sıklaşması kısa yatay mesafede yükselti farkının arttığını, yani eğimin fazla olduğunu gösterir.',
  },
  {
    id: 'q-tyt-cog-2',
    track: 'YKS-TYT',
    subject: 'cografya',
    topicId: 'tyt-cog-1',
    topicLabel: 'Atmosfer ve Nem',
    difficulty: 'Orta',
    stem: 'Mutlak nemi sabit olan bir hava kütlesinin sıcaklığı artırıldığında bağıl nem nasıl değişir?',
    options: ['Artar', 'Azalır', 'Değişmez', 'Önce artar sonra sıfırlanır', 'Hemen yağış oluşur'],
    correctIndex: 1,
    explanation: 'Sıcaklık arttıkça havanın nem taşıma kapasitesi (maksimum nem) büyür. Mutlak nem sabitken bağıl nem = Mutlak / Maksimum oranı azalır.',
  },

  // ================= YKS-AYT =================
  {
    id: 'q-ayt-mat-1',
    track: 'YKS-AYT',
    subject: 'matematik',
    topicId: 'ayt-mat-1',
    topicLabel: 'Türev',
    difficulty: 'Orta',
    stem: 'f(x) = x³ − 3x² + 5 fonksiyonuna x = 3 noktasından çizilen teğetin eğimi kaçtır?',
    options: ['3', '6', '9', '12', '15'],
    correctIndex: 2,
    explanation: 'f′(x) = 3x² − 6x. x = 3 noktasındaki teğetin eğimi f′(3) = 3(9) − 6(3) = 27 − 18 = 9 olur.',
  },
  {
    id: 'q-ayt-mat-2',
    track: 'YKS-AYT',
    subject: 'matematik',
    topicId: 'ayt-mat-2',
    topicLabel: 'Logaritma',
    difficulty: 'Kolay',
    stem: 'log₂(32) + log₃(27) toplamının değeri kaçtır?',
    options: ['6', '7', '8', '9', '10'],
    correctIndex: 2,
    explanation: '32 = 2⁵ olduğundan log₂(32) = 5; 27 = 3³ olduğundan log₃(27) = 3. Toplam 5 + 3 = 8’dir.',
  },
  {
    id: 'q-ayt-mat-3',
    track: 'YKS-AYT',
    subject: 'matematik',
    topicId: 'ayt-mat-2',
    topicLabel: 'Diziler',
    difficulty: 'Orta',
    stem: 'Bir (aₙ) aritmetik dizisinde a₁ = 4 ve ortak fark d = 3 olduğuna göre, dizinin 10. terimi (a₁₀) kaçtır?',
    options: ['28', '31', '34', '37', '40'],
    correctIndex: 1,
    explanation: 'aₙ = a₁ + (n − 1)d formülüne göre a₁₀ = 4 + (10 − 1)·3 = 4 + 27 = 31.',
  },
  {
    id: 'q-ayt-edb-1',
    track: 'YKS-AYT',
    subject: 'edebiyat',
    topicId: 'ayt-edb-1',
    topicLabel: 'Divan Edebiyatı',
    difficulty: 'Orta',
    stem: 'Divan şiirinde bir gazelin ilk beytine verilen ad aşağıdakilerden hangisidir?',
    options: ['Makta', 'Matla', 'Hüsn-i matla', 'Mahlas beyti', 'Beytü’l-gazel'],
    correctIndex: 1,
    explanation: 'Gazelin ve kasidenin kendi arasında uyaklı (aa) ilk beytine "matla", son beytine "makta" denir.',
  },
  {
    id: 'q-ayt-edb-2',
    track: 'YKS-AYT',
    subject: 'edebiyat',
    topicId: 'ayt-edb-1',
    topicLabel: 'Tanzimat Edebiyatı',
    difficulty: 'Kolay',
    stem: 'Türk edebiyatında Batılı anlamda ilk tiyatro eseri sayılan "Şair Evlenmesi"nin yazarı kimdir?',
    options: ['Namık Kemal', 'Ziya Paşa', 'Şinasi', 'Ahmet Mithat Efendi', 'Recaizade Mahmut Ekrem'],
    correctIndex: 2,
    explanation: '"Şair Evlenmesi" Şinasi tarafından 1860 yılında kaleme alınmış olup edebiyatımızın ilk tiyatro eseridir.',
  },

  // ================= LGS =================
  {
    id: 'q-lgs-mat-1',
    track: 'LGS',
    subject: 'matematik',
    topicId: 'lgs-mat-1',
    topicLabel: 'EBOB - EKOK',
    difficulty: 'Orta',
    stem: 'Aralarında asal iki doğal sayının çarpımı 72 olduğuna göre, bu sayıların EKOK değeri kaçtır?',
    options: ['1', '12', '36', '72'],
    correctIndex: 3,
    explanation: 'Aralarında asal iki sayının EBOB’u 1’dir. EBOB · EKOK = Sayıların çarpımı olduğundan EKOK = 72 olur.',
  },
  {
    id: 'q-lgs-mat-2',
    track: 'LGS',
    subject: 'matematik',
    topicId: 'lgs-mat-1',
    topicLabel: 'Üslü İfadeler',
    difficulty: 'Kolay',
    stem: '45 000 000 sayısının bilimsel gösterimi aşağıdakilerden hangisidir?',
    options: ['45 × 10⁶', '4,5 × 10⁷', '0,45 × 10⁸', '4,5 × 10⁶'],
    correctIndex: 1,
    explanation: 'Bilimsel gösterimde katsayı 1 ≤ a < 10 aralığında olmalıdır. Virgül 7 basamak sola kaydırılır: 4,5 × 10⁷.',
  },
  {
    id: 'q-lgs-tr-1',
    track: 'LGS',
    subject: 'turkce',
    topicId: 'lgs-tr-1',
    topicLabel: 'Fiilimsiler',
    difficulty: 'Kolay',
    stem: '"Güneş doğarken sahilde yürüyüş yapmak bana çok iyi geliyor." cümlesindeki "doğarken" sözcüğünün türü nedir?',
    options: ['İsim-fiil', 'Sıfat-fiil', 'Zarf-fiil', 'Çekimli fiil'],
    correctIndex: 2,
    explanation: '"-ken" eki cümleye zaman anlamı katan bir zarf-fiil (bağ-fiil) ekidir.',
  },
  {
    id: 'q-lgs-ing-1',
    track: 'LGS',
    subject: 'ingilizce',
    topicId: 'lgs-ing-1',
    topicLabel: 'Friendship',
    difficulty: 'Kolay',
    stem: 'Maya: "Would you like to join our picnic on Sunday?" — Leo: "_____, I have to visit my grandparents."',
    options: [
      'Sure, count me in',
      'That sounds awesome',
      'I would love to, but I can’t',
      'Yes, I am totally free',
    ],
    correctIndex: 2,
    explanation: 'Leo bir mazeret ("büyükannem ve büyükbabamı ziyaret etmeliyim") sunduğuna göre daveti nazikçe reddeden "I would love to, but I can’t" ifadesi doğru seçenektir.',
  },

  // ================= KPSS =================
  {
    id: 'q-kpss-tar-1',
    track: 'KPSS',
    subject: 'tarih',
    topicId: 'kpss-tar-1',
    topicLabel: 'Osmanlı Kültür ve Medeniyeti',
    difficulty: 'Orta',
    stem: 'Osmanlı Devleti’nde Divan-ı Hümayun’da maliye işlerinden sorumlu üye aşağıdakilerden hangisidir?',
    options: ['Kazasker', 'Defterdar', 'Nişancı', 'Reisülküttab', 'Şeyhülislam'],
    correctIndex: 1,
    explanation: 'Defterdar devletin gelir-gider dengesi ve bütçe gibi mali işlerinden sorumlu kalemiye sınıfı üyesidir.',
  },
  {
    id: 'q-kpss-cog-1',
    track: 'KPSS',
    subject: 'cografya',
    topicId: 'kpss-cog-1',
    topicLabel: 'Türkiye Coğrafi Konumu',
    difficulty: 'Kolay',
    stem: 'Türkiye’nin en doğusu ile en batısı arasında kaç dakikalık yerel saat farkı vardır?',
    options: ['60', '68', '76', '84', '90'],
    correctIndex: 2,
    explanation: 'Türkiye 26°–45° Doğu meridyenleri arasındadır (19 meridyen). 19 × 4 = 76 dakikalık yerel saat farkı bulunur.',
  },
  {
    id: 'q-kpss-mat-1',
    track: 'KPSS',
    subject: 'matematik',
    topicId: 'tyt-mat-2',
    topicLabel: 'Oran - Orantı',
    difficulty: 'Orta',
    stem: '3, 4 ve 5 sayılarıyla doğru orantılı olarak paylaşılan 240 TL’den en büyük payı alan kişi kaç TL alır?',
    options: ['60', '80', '100', '120', '150'],
    correctIndex: 2,
    explanation: '3k + 4k + 5k = 12k = 240 ⇒ k = 20. En büyük pay 5k = 5 × 20 = 100 TL’dir.',
  },
];



// ================= KİŞİSEL YKS-EA SORU PAKETİ — ÖZGÜN SORULAR =================
const EA_QUESTION_PACK: Question[] = [
  // TYT MATEMATİK
  { id:'q-ea-tyt-mat-01', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-1', topicLabel:'Sayılar ve Bölünebilme', difficulty:'Orta', stem:'Bir doğal sayı 5 ile bölündüğünde 2, 3 ile bölündüğünde 1 kalanını veriyor. 30’dan küçük bu koşulları sağlayan kaç doğal sayı vardır?', options:['1','2','3','4','5'], correctIndex:1, explanation:'Sayı n olsun. n ≡ 2 (mod 5) koşulunu sağlayan 2, 7, 12, 17, 22, 27 sayılarından 3 ile bölümünden 1 kalanını verenler 7 ve 22’dir. İki sayı vardır.' },
  { id:'q-ea-tyt-mat-02', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-1', topicLabel:'Rasyonel Sayılar', difficulty:'Orta', stem:'Bir depodaki suyun önce 1/3’ü, kalan suyun da 1/4’ü kullanılıyor. Depoda son durumda 30 litre su kaldığına göre başlangıçta kaç litre su vardır?', options:['45','54','60','72','90'], correctIndex:2, explanation:'Başlangıç miktarı x olsun. İlk işlemden sonra 2x/3, ikinci işlemden sonra bunun 3/4’ü yani x/2 kalır. x/2=30 olduğundan x=60 litredir.' },
  { id:'q-ea-tyt-mat-03', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-2', topicLabel:'Yaş Problemleri', difficulty:'Orta', stem:'Bir annenin yaşı kızının yaşının 4 katıdır. 6 yıl sonra annenin yaşı kızının yaşının 2,5 katı olacağına göre kız bugün kaç yaşındadır?', options:['4','5','6','7','8'], correctIndex:2, explanation:'Kızın yaşı x ise annenin yaşı 4x olur. 4x+6=2,5(x+6) ⇒ 1,5x=9 ⇒ x=6.' },
  { id:'q-ea-tyt-mat-04', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-2', topicLabel:'Karışım Problemleri', difficulty:'Zor', stem:'%30’u tuz olan 40 kg tuzlu su karışımına, tuz oranı %10 olan başka bir karışımdan kaç kg eklenirse son karışımın tuz oranı %20 olur?', options:['20','30','40','50','60'], correctIndex:2, explanation:'İlk karışımda 12 kg tuz vardır. x kg ikinci karışım eklenirse tuz miktarı 12+0,1x, toplam kütle 40+x olur. (12+0,1x)/(40+x)=0,2 ⇒ 12+0,1x=8+0,2x ⇒ x=40.' },
  { id:'q-ea-tyt-mat-05', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-2', topicLabel:'İşçi Problemleri', difficulty:'Orta', stem:'Aynı işi tek başına A işçisi 12 günde, B işçisi 18 günde bitiriyor. İkisi birlikte 4 gün çalıştıktan sonra A ayrılırsa kalan işi B kaç günde tamamlar?', options:['6','7','8','9','10'], correctIndex:2, explanation:'Bir günlük ortak iş miktarı 1/12+1/18=5/36’dır. Dört günde 20/36=5/9’u biter, 4/9’u kalır. B günde 1/18 iş yaptığı için kalan süre (4/9)·18=8 gündür.' },
  { id:'q-ea-tyt-mat-06', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-3', topicLabel:'Mantık ve Kümeler', difficulty:'Orta', stem:'A ve B kümeleri için s(A)=18, s(B)=15 ve s(A∩B)=7’dir. Buna göre s(A∪B) kaçtır?', options:['23','24','25','26','27'], correctIndex:3, explanation:'Birleşim sayısı s(A∪B)=s(A)+s(B)−s(A∩B)=18+15−7=26’dır.' },
  { id:'q-ea-tyt-mat-07', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-3', topicLabel:'Olasılık', difficulty:'Orta', stem:'Bir torbada 4 kırmızı, 3 mavi ve 2 beyaz bilye vardır. Rastgele çekilen bir bilyenin mavi olmama olasılığı kaçtır?', options:['1/9','1/3','4/9','2/3','7/9'], correctIndex:3, explanation:'Toplam 9 bilyenin 4+2=6 tanesi mavi değildir. Olasılık 6/9=2/3’tür.' },
  { id:'q-ea-tyt-mat-08', track:'YKS-TYT', subject:'matematik', topicId:'tyt-mat-3', topicLabel:'Veri ve İstatistik', difficulty:'Kolay', stem:'Beş sayının aritmetik ortalaması 14’tür. Bu sayılara 14 ve 21 sayıları eklenirse yeni aritmetik ortalama kaç olur?', options:['13','14','15','16','17'], correctIndex:2, explanation:'İlk beş sayının toplamı 5·14=70’tir. Yeni toplam 70+14+21=105, sayı adedi 7 olur. Yeni ortalama 105/7=15’tir.' },

  // TYT TÜRKÇE
  { id:'q-ea-tyt-tr-01', track:'YKS-TYT', subject:'turkce', topicId:'tyt-tr-2', topicLabel:'Paragrafta Yardımcı Düşünce', difficulty:'Orta', passage:'Bir kentin belleği yalnızca anıtsal yapılarda saklı değildir. Eski bir çarşının sesleri, mahalle fırınının kokusu, sokak adlarının hikâyesi de geçmişi bugüne taşır. Bu nedenle kentleri yenilerken yalnızca fiziksel güvenliği ve ulaşımı değil, gündelik hayatın biriktirdiği kültürel izleri de gözetmek gerekir.', stem:'Bu parçadan aşağıdakilerden hangisine ulaşılabilir?', options:['Kent belleği yalnızca tarihî eserlerden oluşur.','Kentsel yenileme kültürel sürekliliği de dikkate almalıdır.','Ulaşım yatırımları kent kimliğini her zaman yok eder.','Mahalle kültürü değişime bütünüyle kapalıdır.','Sokak adları kentlerin gelişmesini engeller.'], correctIndex:1, explanation:'Parça, kent belleğinin gündelik yaşam izlerini de kapsadığını ve yenileme süreçlerinde bunların korunması gerektiğini savunur.' },
  { id:'q-ea-tyt-tr-02', track:'YKS-TYT', subject:'turkce', topicId:'tyt-tr-2', topicLabel:'Paragrafta Yapı', difficulty:'Zor', passage:'Bir araştırmanın değeri, ulaştığı sonucun şaşırtıcılığından önce, o sonuca hangi yöntemle ulaştığıyla ölçülür. Çünkü aynı veriler, farklı yöntemlerle incelendiğinde birbirinden uzak yorumlara kapı aralayabilir. Bu yüzden bilimsel tartışmada yalnızca sonucu değil, sonucun dayandığı süreci de sorgulamak gerekir.', stem:'Bu parçaya göre bilimsel bir iddianın değerlendirilmesinde öncelikle neye dikkat edilmelidir?', options:['Sonucun gündelik beklentilerle uyuşmasına','Araştırmacının tanınmış olmasına','Kullanılan yöntemin ve çıkarım sürecinin tutarlılığına','Verilerin sayısının mümkün olduğunca az olmasına','Sonucun kolay anlaşılır biçimde sunulmasına'], correctIndex:2, explanation:'Yazar, sonucun tek başına yeterli olmadığını; verilerin hangi yöntemle yorumlandığının da denetlenmesi gerektiğini vurgular.' },
  { id:'q-ea-tyt-tr-03', track:'YKS-TYT', subject:'turkce', topicId:'tyt-tr-1', topicLabel:'Cümlede Anlam', difficulty:'Orta', stem:'Aşağıdaki cümlelerin hangisinde koşul anlamı vardır?', options:['Yağmur başladığından gezi ertelendi.','Düzenli tekrar yaparsan bilgilerin daha kalıcı olur.','Kitabı bitirmek için hafta sonunu ayırdı.','Sınavdan sonra arkadaşlarıyla buluştu.','Bu kadar yorulmasına rağmen çalışmayı sürdürdü.'], correctIndex:1, explanation:'“Düzenli tekrar yaparsan” bölümü, bilgilerin kalıcı olmasını bir koşula bağlar.' },
  { id:'q-ea-tyt-tr-04', track:'YKS-TYT', subject:'turkce', topicId:'tyt-tr-1', topicLabel:'Anlatım Biçimleri', difficulty:'Orta', stem:'“Dar sokakların iki yanına sıralanan taş evler, akşam güneşinde kızıl bir renge bürünüyordu. Pencerelerden sızan ışıklar, meydandaki sessizliği daha da belirginleştiriyordu.” Bu parçada ağır basan anlatım biçimi hangisidir?', options:['Tartışma','Açıklama','Öyküleme','Betimleme','Kanıtlama'], correctIndex:3, explanation:'Mekânın görünüşü ve duyusal özellikleri ayrıntılı biçimde aktarıldığı için betimleme ağır basar.' },
  { id:'q-ea-tyt-tr-05', track:'YKS-TYT', subject:'turkce', topicId:'tyt-tr-3', topicLabel:'Ses Bilgisi', difficulty:'Orta', stem:'Aşağıdaki sözcüklerin hangisinde ünsüz yumuşaması vardır?', options:['kitapçı','ağacı','seçkin','sınıfta','renkli'], correctIndex:1, explanation:'“Ağaç” sözcüğü ünlüyle başlayan iyelik eki aldığında “ağacı” olur; ç sesi c’ye dönüşür.' },
  { id:'q-ea-tyt-tr-06', track:'YKS-TYT', subject:'turkce', topicId:'tyt-tr-3', topicLabel:'Yazım Kuralları', difficulty:'Kolay', stem:'Aşağıdaki cümlelerin hangisinde büyük harflerin kullanımı doğrudur?', options:['Bu yaz Ege Denizi kıyısında tatil yaptık.','Annem pazartesi Günü gelecek.','Türk dili ve edebiyatı Bölümünde okuyor.','Van gölü çevresini gezdik.','Kuzey Anadolu fay Hattı incelendi.'], correctIndex:0, explanation:'Özel coğrafi ad olan Ege Denizi’nin her iki sözcüğü büyük harfle başlar. Diğer seçeneklerde gereksiz veya eksik büyük harf kullanımı vardır.' },

  // TYT TARİH
  { id:'q-ea-tyt-tar-01', track:'YKS-TYT', subject:'tarih', topicId:'tyt-tar-1', topicLabel:'İlk Türk Devletleri', difficulty:'Orta', stem:'İlk Türk devletlerinde ülkenin hanedan üyelerinin ortak malı sayılması aşağıdakilerden hangisinin ortaya çıkmasında etkili olmuştur?', options:['Merkezî otoritenin her dönemde güçlenmesinin','Taht mücadelelerinin yaşanmasının','Yerleşik hayatın zorunlu hâle gelmesinin','Ticaret yollarının önemini yitirmesinin','Dinî birliğin sağlanmasının'], correctIndex:1, explanation:'Ülkenin hanedan üyelerinin ortak malı kabul edilmesi, hükümdarlık üzerinde birden fazla kişinin hak iddia etmesine ve taht mücadelelerine zemin hazırlamıştır.' },
  { id:'q-ea-tyt-tar-02', track:'YKS-TYT', subject:'tarih', topicId:'tyt-tar-1', topicLabel:'Osmanlı Kültür ve Medeniyeti', difficulty:'Orta', stem:'Osmanlı Devleti’nde tımar sisteminin uygulanmasıyla aşağıdakilerden hangisinin birlikte sağlanması amaçlanmıştır?', options:['Deniz ticaretinin devlet tekeline alınması','Taşrada güvenliğin ve üretimin sürekliliğinin desteklenmesi','Kapıkulu askerlerinin sayısının azaltılması','Gayrimüslimlerin yönetime katılması','Loncaların merkezî yönetime bağlanması'], correctIndex:1, explanation:'Tımar gelirleri karşılığında atlı asker yetiştirilmesi, taşrada güvenliğin korunması ve tarımsal üretimin sürmesi hedeflenmiştir.' },
  { id:'q-ea-tyt-tar-03', track:'YKS-TYT', subject:'tarih', topicId:'tyt-tar-1', topicLabel:'Millî Mücadele', difficulty:'Orta', stem:'Sivas Kongresi’nde bütün yararlı cemiyetlerin Anadolu ve Rumeli Müdafaa-i Hukuk Cemiyeti adı altında birleştirilmesi öncelikle hangi amaca yöneliktir?', options:['Saltanatı hemen kaldırmaya','Millî Mücadele’yi tek merkezden ve ortak hedefle yürütmeye','Düzenli ordunun görevini sona erdirmeye','İstanbul Hükûmeti ile bütün ilişkileri kesmeye','Yeni bir anayasa ilan etmeye'], correctIndex:1, explanation:'Cemiyetlerin tek çatı altında birleşmesi, dağınık direnişi ortak bir teşkilat ve karar merkezi etrafında toplama amacını taşır.' },
  { id:'q-ea-tyt-tar-04', track:'YKS-TYT', subject:'tarih', topicId:'tyt-tar-1', topicLabel:'Atatürk İlkeleri', difficulty:'Kolay', stem:'Devletin ekonomik hayatı düzenleyici ve gerektiğinde yatırımcı rol üstlenmesini savunan Atatürk ilkesi hangisidir?', options:['Laiklik','Milliyetçilik','Devletçilik','Cumhuriyetçilik','Halkçılık'], correctIndex:2, explanation:'Devletçilik, ekonomik kalkınmada devletin düzenleyici ve gerektiğinde doğrudan yatırımcı rol üstlenmesini ifade eder.' },

  // TYT COĞRAFYA
  { id:'q-ea-tyt-cog-01', track:'YKS-TYT', subject:'cografya', topicId:'tyt-cog-1', topicLabel:'Nüfus ve Göç', difficulty:'Orta', stem:'Bir ülkede doğum oranı düşerken ortalama yaşam süresinin uzaması, uzun vadede aşağıdakilerden hangisini doğrudan artırır?', options:['Genç nüfus oranını','Yaşlı nüfusun toplam nüfus içindeki payını','Bebek ölüm oranını','Kırsal nüfusun mutlak miktarını','Doğal nüfus artış hızını'], correctIndex:1, explanation:'Doğumların azalması genç nüfusun payını düşürürken yaşam süresinin uzaması yaşlı nüfusun toplam içindeki oranını yükseltir.' },
  { id:'q-ea-tyt-cog-02', track:'YKS-TYT', subject:'cografya', topicId:'tyt-cog-1', topicLabel:'Türkiye’de Tarım', difficulty:'Orta', stem:'Türkiye’de kıyı bölgelerinde seracılığın iç kesimlere göre daha yaygın olmasında aşağıdakilerden hangisi temel etkendir?', options:['Yıllık sıcaklık farkının daha fazla olması','Kış sıcaklıklarının daha ılıman geçmesi','Yükseltinin her yerde fazla olması','Yaz kuraklığının hiç görülmemesi','Toprakların tamamının alüvyal olması'], correctIndex:1, explanation:'Kıyı bölgelerinde deniz etkisiyle kışların daha ılıman geçmesi, seralarda ısıtma maliyetini azaltır ve üretim dönemini uzatır.' },
  { id:'q-ea-tyt-cog-03', track:'YKS-TYT', subject:'cografya', topicId:'tyt-cog-1', topicLabel:'Türkiye’de Ulaşım', difficulty:'Orta', stem:'Dağların kıyıya paralel uzandığı bir bölgede kıyı ile iç kesimler arasındaki ulaşımın zorlaşmasının temel nedeni nedir?', options:['Akarsu rejiminin düzenli olması','Kıyı ovalarının geniş yer kaplaması','Yükselti ve eğimin kısa mesafede artması','Yıllık yağışın az olması','Nüfusun seyrek olması'], correctIndex:2, explanation:'Kıyıya paralel uzanan dağ sıraları kıyıdan iç kesimlere geçişi sınırlar; yüksek eğim ve geçitlerin azlığı ulaşımı zorlaştırır.' },
  { id:'q-ea-tyt-cog-04', track:'YKS-TYT', subject:'cografya', topicId:'tyt-cog-1', topicLabel:'Ekonomik Faaliyetler', difficulty:'Kolay', stem:'Bir bölgede liman, demir yolu bağlantısı ve sanayi tesislerinin birlikte gelişmesi öncelikle hangi ekonomik etkinliği destekler?', options:['Dış ticaret ve lojistik','Yaylacılık','Avcılık','Göçebe hayvancılık','Orman ürünleri toplama'], correctIndex:0, explanation:'Liman ve demir yolu, ham madde ve ürün taşımacılığını kolaylaştırarak sanayi ile dış ticaret arasındaki bağlantıyı güçlendirir.' },

  // AYT MATEMATİK — EA
  { id:'q-ea-ayt-mat-01', track:'YKS-AYT', subject:'matematik', topicId:'ayt-mat-1', topicLabel:'Fonksiyonlarda Türev', difficulty:'Orta', stem:'f(x)=x³−6x²+9x+2 fonksiyonunun yerel maksimum değerini aldığı x değeri kaçtır?', options:['0','1','2','3','4'], correctIndex:1, explanation:'f′(x)=3x²−12x+9=3(x−1)(x−3). Türev işareti x=1 öncesinde pozitif, 1 ile 3 arasında negatiftir. Bu nedenle yerel maksimum x=1’de oluşur.' },
  { id:'q-ea-ayt-mat-02', track:'YKS-AYT', subject:'matematik', topicId:'ayt-mat-1', topicLabel:'İntegral', difficulty:'Orta', stem:'∫(2x+3) dx belirsiz integralinin F(0)=4 koşulunu sağlayan sonucu F(2) kaçtır?', options:['10','12','14','16','18'], correctIndex:2, explanation:'F(x)=x²+3x+C. F(0)=4 olduğundan C=4. F(2)=4+6+4=14.' },
  { id:'q-ea-ayt-mat-03', track:'YKS-AYT', subject:'matematik', topicId:'ayt-mat-2', topicLabel:'İkinci Dereceden Denklemler', difficulty:'Orta', stem:'x²−(m+2)x+2m=0 denkleminin köklerinden biri 2 olduğuna göre diğer kök kaçtır?', options:['m','m+2','2m','m−2','2'], correctIndex:0, explanation:'Kökler çarpımı 2m’dir. Köklerden biri 2 olduğuna göre diğer kök 2m/2=m olur.' },
  { id:'q-ea-ayt-mat-04', track:'YKS-AYT', subject:'matematik', topicId:'ayt-mat-2', topicLabel:'Trigonometri', difficulty:'Orta', stem:'0°<α<90° ve sinα=3/5 olduğuna göre tanα kaçtır?', options:['3/5','3/4','4/3','4/5','5/3'], correctIndex:1, explanation:'Dar açıda cosα=4/5 bulunur. tanα=sinα/cosα=(3/5)/(4/5)=3/4.' },
  { id:'q-ea-ayt-mat-05', track:'YKS-AYT', subject:'matematik', topicId:'ayt-mat-2', topicLabel:'Olasılık', difficulty:'Zor', stem:'Adil iki zar birlikte atılıyor. Üst yüzlerde görülen sayıların toplamının 8 ve çarpımının çift olma olasılığı kaçtır?', options:['1/18','1/12','1/9','1/6','1/4'], correctIndex:1, explanation:'Toplamı 8 yapan sıralı ikililer (2,6),(3,5),(4,4),(5,3),(6,2) olmak üzere 5 tanedir. Çarpımı tek olan (3,5) ve (5,3) çıkarılır. 3 uygun durum/36 olası durum=1/12’dir.' },

  // AYT EDEBİYAT — EA
  { id:'q-ea-ayt-edb-01', track:'YKS-AYT', subject:'edebiyat', topicId:'ayt-edb-1', topicLabel:'Halk Edebiyatı', difficulty:'Orta', stem:'Âşık edebiyatında şiirlerin çoğunlukla saz eşliğinde, hece ölçüsüyle ve dörtlükler hâlinde söylenmesi aşağıdaki özelliklerden hangisiyle doğrudan ilişkilidir?', options:['Arapça ve Farsça tamlamaların yoğunluğuyla','Sözlü gelenek ve halkın konuşma diliyle','Aruz ölçüsünün zorunlu kullanımıyla','Yalnızca saray çevresinde üretilmesiyle','Mensur biçimlerin baskın olmasıyla'], correctIndex:1, explanation:'Âşık edebiyatı sözlü kültür ortamında gelişir; hece ölçüsü, dörtlük ve halkın konuşma dili temel özellikleridir.' },
  { id:'q-ea-ayt-edb-02', track:'YKS-AYT', subject:'edebiyat', topicId:'ayt-edb-1', topicLabel:'Servetifünun Edebiyatı', difficulty:'Orta', stem:'Servetifünun edebiyatının dil ve üslup anlayışıyla ilgili aşağıdakilerden hangisi doğrudur?', options:['Sade halk dili ve hece ölçüsü esas alınmıştır.','Ağır, sanatlı ve Arapça-Farsça sözcüklerin yoğun olduğu bir dil kullanılmıştır.','Yalnızca sözlü ürünler verilmiştir.','Şiirde tamamen serbest ölçü benimsenmiştir.','Edebiyatın toplumsal işlevi bütünüyle reddedilmiştir.'], correctIndex:1, explanation:'Servetifünun sanatçıları ağır ve sanatlı bir dil kullanmış, özellikle şiirde aruz ölçüsünü sürdürmüştür.' },
  { id:'q-ea-ayt-edb-03', track:'YKS-AYT', subject:'edebiyat', topicId:'ayt-edb-1', topicLabel:'Millî Edebiyat', difficulty:'Kolay', stem:'Millî Edebiyat döneminde dilde sadeleşme düşüncesini savunan ve “Yeni Lisan” hareketinin öncülerinden olan isim kimdir?', options:['Tevfik Fikret','Ziya Gökalp','Cenap Şahabettin','Recaizade Mahmut Ekrem','Abdülhak Hamit Tarhan'], correctIndex:1, explanation:'Yeni Lisan hareketi Genç Kalemler çevresinde gelişmiş; Ömer Seyfettin, Ziya Gökalp ve Ali Canip Yöntem öncü isimler olmuştur.' },
  { id:'q-ea-ayt-edb-04', track:'YKS-AYT', subject:'edebiyat', topicId:'ayt-edb-1', topicLabel:'Cumhuriyet Dönemi Romanı', difficulty:'Orta', stem:'Anadolu insanını, köy ve kasaba yaşamını toplumsal gerçekçi bir bakışla ele alan roman anlayışı aşağıdakilerden hangisiyle en yakından ilişkilidir?', options:['Bireyin bilinçaltını esas alan sürrealizmle','Toplumcu gerçekçi romanla','Klasik pastoral şiirle','Divan nesriyle','Fecriati estetiğiyle'], correctIndex:1, explanation:'Toplumcu gerçekçi roman, toplumsal yapı, emek, eşitsizlik ve Anadolu insanının yaşam koşullarını gerçekçi bir bakışla işler.' },
  { id:'q-ea-ayt-edb-05', track:'YKS-AYT', subject:'edebiyat', topicId:'ayt-edb-1', topicLabel:'Nazım Biçimleri', difficulty:'Orta', stem:'Bentlerden oluşan, her bendin sonunda tekrarlanan bir nakaratı bulunan ve özellikle aşk, doğa, güzellik konularını işleyen Divan şiiri nazım biçimi hangisidir?', options:['Kaside','Rubai','Şarkı','Mesnevi','Tuyuğ'], correctIndex:2, explanation:'Şarkı, bestelenmeye elverişli yapısı ve bent sonlarındaki nakaratıyla tanınır; Nedim bu türün önemli temsilcisidir.' },

  // AYT TARİH-1
  { id:'q-ea-ayt-tar-01', track:'YKS-AYT', subject:'tarih', topicId:'ayt-tar-1', topicLabel:'Osmanlı Kuruluş ve Yükselme', difficulty:'Orta', stem:'Osmanlı Devleti’nin Rumeli’de kalıcı hâle gelmesinde aşağıdakilerden hangisi doğrudan etkili olmuştur?', options:['Ankara Savaşı’nın kazanılması','İskân politikasıyla fethedilen yerlere Türk nüfus yerleştirilmesi','Kapitülasyonların kaldırılması','Coğrafi Keşiflerin başlaması','Tımar sisteminin tamamen terk edilmesi'], correctIndex:1, explanation:'İskân politikası, fethedilen bölgelerde nüfus ve üretim düzenini güçlendirerek Osmanlı hâkimiyetinin kalıcılaşmasına katkı sağlamıştır.' },
  { id:'q-ea-ayt-tar-02', track:'YKS-AYT', subject:'tarih', topicId:'ayt-tar-1', topicLabel:'Osmanlı Kültür ve Medeniyeti', difficulty:'Orta', stem:'Osmanlı klasik döneminde medreselerde eğitim ve müderrislerin atanmasıyla ilgili işlerden sorumlu görevli aşağıdakilerden hangisidir?', options:['Defterdar','Kazasker','Nişancı','Kaptanıderya','Yeniçeri ağası'], correctIndex:1, explanation:'Kazasker, ilmiye sınıfının üst düzey görevlilerindendir; kadı ve müderris atamalarında etkili olmuştur.' },
  { id:'q-ea-ayt-tar-03', track:'YKS-AYT', subject:'tarih', topicId:'ayt-tar-1', topicLabel:'19. Yüzyıl Islahatları', difficulty:'Orta', stem:'Tanzimat Fermanı’nda can, mal ve namus güvenliğinin güvence altına alınması aşağıdaki amaçlardan hangisine yöneliktir?', options:['Hukuk devleti anlayışını güçlendirmeye','Saltanat yönetimini sona erdirmeye','Yeniçeri Ocağı’nı yeniden kurmaya','Ayanların merkezî yönetimi ele geçirmesine','Dış ticareti bütünüyle yasaklamaya'], correctIndex:0, explanation:'Ferman, padişah dâhil herkesin hukuk kurallarıyla bağlı olduğu yönünde bir güvence oluşturarak hukuk devleti anlayışını güçlendirmeyi amaçlamıştır.' },
  { id:'q-ea-ayt-tar-04', track:'YKS-AYT', subject:'tarih', topicId:'ayt-tar-1', topicLabel:'20. Yüzyıl Osmanlı', difficulty:'Zor', stem:'Osmanlı Devleti’nin I. Dünya Savaşı’na Almanya yanında katılmasında aşağıdakilerden hangisi etkili olan nedenlerden biri değildir?', options:['Kaybedilen toprakları geri alma düşüncesi','Siyasi yalnızlıktan kurtulma arayışı','Almanya’nın savaşı kazanacağı beklentisi','Kapitülasyonları genişletme hedefi','İttihat ve Terakki yöneticilerinin Alman yanlısı politikası'], correctIndex:3, explanation:'Osmanlı yönetimi kapitülasyonları genişletmeyi değil, 1914’te tek taraflı kaldırmayı hedeflemiştir.' },
  { id:'q-ea-ayt-tar-05', track:'YKS-AYT', subject:'tarih', topicId:'ayt-tar-1', topicLabel:'Millî Mücadele ve Antlaşmalar', difficulty:'Orta', stem:'Lozan Antlaşması’nda kapitülasyonların kaldırılması, öncelikle hangi alanda tam bağımsızlık sağlandığının göstergesidir?', options:['Askerî','Ekonomik ve hukuki','Eğitim','Kültürel','Yerel yönetim'], correctIndex:1, explanation:'Kapitülasyonların kaldırılması, yabancılara tanınan ayrıcalıkları sona erdirerek ekonomik ve hukuki egemenliği güçlendirmiştir.' },

  // AYT COĞRAFYA-1
  { id:'q-ea-ayt-cog-01', track:'YKS-AYT', subject:'cografya', topicId:'ayt-cog-1', topicLabel:'Ekosistem ve Biyoçeşitlilik', difficulty:'Orta', stem:'Bir bölgede doğal bitki örtüsünün tür çeşitliliğinin fazla olmasında aşağıdakilerden hangisi genellikle belirleyici bir etkendir?', options:['İklim koşullarının çeşitlilik göstermesi','Yükseltinin her yerde aynı olması','Toprak oluşumunun tamamen durması','Yıllık sıcaklık farkının sıfır olması','Akarsu ağının bulunmaması'], correctIndex:0, explanation:'Sıcaklık, yağış ve yer şekillerinin çeşitlenmesi farklı yaşam ortamları oluşturarak biyoçeşitliliği artırabilir.' },
  { id:'q-ea-ayt-cog-02', track:'YKS-AYT', subject:'cografya', topicId:'ayt-cog-1', topicLabel:'Türkiye’de Nüfus Politikaları', difficulty:'Orta', stem:'Türkiye’de nüfus artış hızının düşmesi ve yaşlı nüfus oranının yükselmesi, uzun vadede hangi politika alanının önemini artırır?', options:['Yalnızca askerî nüfus sayımının','Yaşlı bakım hizmetleri ve sosyal güvenlik planlamasının','Çocuk nüfusa yönelik okul ihtiyacının her yerde artmasının','Kırsal göçün tamamen yasaklanmasının','Doğumların kayıt dışı bırakılmasının'], correctIndex:1, explanation:'Yaşlı nüfusun payı arttıkça sağlık, bakım, emeklilik ve sosyal güvenlik hizmetlerinin planlanması daha önemli hâle gelir.' },
  { id:'q-ea-ayt-cog-03', track:'YKS-AYT', subject:'cografya', topicId:'ayt-cog-1', topicLabel:'Ekonomik Coğrafya', difficulty:'Orta', stem:'Bir ülkede yüksek teknoloji ürünlerinin ihracattaki payının artması aşağıdakilerden hangisinin göstergesi olarak değerlendirilebilir?', options:['Üretimde bilgi ve teknoloji kullanımının geliştiğinin','Tarımın tümüyle ortadan kalktığının','Dış ticaretin sona erdiğinin','İş gücünün tamamının niteliksizleştiğinin','Doğal kaynakların sınırsız olduğunun'], correctIndex:0, explanation:'Yüksek teknoloji ürünlerinin ihracattaki payının artması, Ar-Ge, nitelikli iş gücü ve teknoloji temelli üretim kapasitesinin geliştiğine işaret edebilir.' },
  { id:'q-ea-ayt-cog-04', track:'YKS-AYT', subject:'cografya', topicId:'ayt-cog-1', topicLabel:'Küresel Ticaret ve Ulaşım', difficulty:'Zor', stem:'Bir limanın hinterlandının geniş olması aşağıdakilerden hangisini doğrudan kolaylaştırır?', options:['Limanın yalnızca yolcu taşımacılığı yapmasını','Limanın iç bölgelerle ticari bağlantı kurmasını','Kıyı akıntılarının tamamen durmasını','Gümrük işlemlerinin ortadan kalkmasını','Liman çevresinde nüfusun zorunlu olarak azalmasını'], correctIndex:1, explanation:'Hinterland, limanın hizmet verdiği iç bölgeyi ifade eder. Geniş hinterland, limanın daha geniş bir üretim ve tüketim alanıyla bağlantı kurmasını sağlar.' },
  { id:'q-ea-ayt-cog-05', track:'YKS-AYT', subject:'cografya', topicId:'ayt-cog-1', topicLabel:'Türkiye’de Bölgesel Kalkınma', difficulty:'Orta', stem:'Bir bölgede ulaşım altyapısının geliştirilmesi, mesleki eğitimin yaygınlaştırılması ve yerel üreticilerin pazara erişiminin kolaylaştırılması birlikte hangi hedefe hizmet eder?', options:['Bölgesel gelişmişlik farklarını azaltmaya','Doğal nüfus artışını zorunlu olarak sıfırlamaya','Tarım ve sanayi faaliyetlerini tümüyle durdurmaya','Bölgenin dış ticaret bağlantılarını kesmeye','Yerleşmelerin tamamını kırsal alana taşımaya'], correctIndex:0, explanation:'Ulaşım, nitelikli iş gücü ve pazara erişim yatırımları bölgenin üretim kapasitesini ve yatırım çekme gücünü artırarak bölgesel gelişmişlik farklarının azaltılmasına katkı sağlar.' },
];

QUESTION_BANK.push(...EA_QUESTION_PACK);

// Fix q-tyt-mat-1 correct answer index carefully (9+3 = 12 -> index 0)
QUESTION_BANK[0] = {
  ...QUESTION_BANK[0],
  correctIndex: 0,
  explanation: 'ab − ba = 9(a − b) = 54 ise a − b = 6 olur. a ve b birer rakam olduğundan en büyük değerler a = 9 ve b = 3’tür. Dolayısıyla a + b = 9 + 3 = 12 olur.',
};

QUESTION_BANK.push(...EXPANSION_QUESTIONS, ...AUTHOR_WORK_QUESTIONS);

// Keep answer-position frequencies balanced per exam track without changing
// the wording or correctness of any option. The ordering is deterministic,
// so saved answer indices remain stable between sessions and page reloads.
function balanceAnswerPositions(questions: Question[]): void {
  const seen = new Map<string, number>();

  for (const question of questions) {
    const optionCount = question.options.length;
    if (optionCount < 2 || !Number.isInteger(question.correctIndex) ||
        question.correctIndex < 0 || question.correctIndex >= optionCount) {
      continue;
    }

    const group = `${question.track}:${optionCount}`;
    const position = seen.get(group) ?? 0;
    const targetIndex = position % optionCount;
    seen.set(group, position + 1);

    if (question.correctIndex === targetIndex) continue;

    const options = [...question.options];
    [options[question.correctIndex], options[targetIndex]] =
      [options[targetIndex], options[question.correctIndex]];
    question.options = options;
    question.correctIndex = targetIndex;
  }
}

// Fix q-tyt-mat-5 correct answer index carefully (2*13 + 7 = 33 -> index 2)
const q5Idx = QUESTION_BANK.findIndex((q) => q.id === 'q-tyt-mat-5');
if (q5Idx !== -1) {
  QUESTION_BANK[q5Idx] = {
    ...QUESTION_BANK[q5Idx],
    correctIndex: 2,
  };
}

balanceAnswerPositions(QUESTION_BANK);

export const TEST_PRESETS: TestPreset[] = [
  {
    id: 'preset-tyt-karma',
    title: 'TYT Hızlı Karma Tarama',
    subtitle: 'Türkçe, Matematik, Fen ve Sosyal kazanımlarından seçme deneme',
    track: 'YKS-TYT',
    subject: 'karma',
    difficulty: 'Karma',
    questionCount: 12,
    durationMinutes: 20,
    code: 'NR-TYT-001',
  },
  {
    id: 'preset-tyt-mat',
    title: 'TYT Matematik Temel ve Problemler',
    subtitle: 'Sayı basamakları, yüzde, hız, fonksiyon ve polinom soruları',
    track: 'YKS-TYT',
    subject: 'matematik',
    difficulty: 'Orta',
    questionCount: 6,
    durationMinutes: 15,
    code: 'NR-MAT-104',
  },
  {
    id: 'preset-tyt-tr',
    title: 'TYT Türkçe Anlam ve Dil Bilgisi',
    subtitle: 'Paragraf, cümlede anlam, yazım ve noktalama taraması',
    track: 'YKS-TYT',
    subject: 'turkce',
    difficulty: 'Karma',
    questionCount: 5,
    durationMinutes: 10,
    code: 'NR-TR-202',
  },
  {
    id: 'preset-tyt-fen',
    title: 'TYT Fen Bilimleri Mini Deneme',
    subtitle: 'Fizik, kimya ve biyoloji temel kavram soruları',
    track: 'YKS-TYT',
    subject: 'karma',
    difficulty: 'Orta',
    questionCount: 4,
    durationMinutes: 8,
    code: 'NR-FIZ-112',
  },
  {
    id: 'preset-ayt-karma',
    title: 'AYT Eşit Ağırlık Karma Tarama',
    subtitle: 'Matematik, Türk Dili ve Edebiyatı, Tarih-1 ve Coğrafya-1',
    track: 'YKS-AYT',
    subject: 'karma',
    difficulty: 'Orta',
    questionCount: 20,
    durationMinutes: 40,
    code: 'NR-AYT-EA-305',
  },
  {
    id: 'preset-lgs-karma',
    title: 'LGS Hazırlık Karma Testi',
    subtitle: 'EBOB-EKOK, üslü ifadeler, fiilimsiler ve İngilizce (3Y=1D)',
    track: 'LGS',
    subject: 'karma',
    difficulty: 'Karma',
    questionCount: 4,
    durationMinutes: 10,
    code: 'NR-LGS-088',
  },
  {
    id: 'preset-kpss-karma',
    title: 'KPSS Genel Kültür & Yetenek',
    subtitle: 'Osmanlı medeniyeti, Türkiye coğrafi konumu ve oran-orantı',
    track: 'KPSS',
    subject: 'karma',
    difficulty: 'Orta',
    questionCount: 3,
    durationMinutes: 8,
    code: 'NR-KPS-041',
  },
];
