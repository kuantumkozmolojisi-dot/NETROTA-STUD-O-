export interface TopicLessonSection { heading: string; body: string; }

/** Original explanatory lesson text for the topics in the atlas. */
export const TOPIC_LESSONS: Record<string, TopicLessonSection[]> = {
  "tyt-tr-1": [
    {
      "heading": "Anlam ilişkilerini bağlam içinde çözümleme",
      "body": "Bir sözcüğün anlamı tek başına değil, cümlede üstlendiği görev ve çevresindeki sözcüklerle birlikte belirlenir. Gerçek anlam, sözcüğün temel ve yaygın anlamıdır; mecaz anlamda sözcük, temel anlamından uzaklaşarak soyut veya aktarılmış bir anlam kazanır. Terim anlam ise bir bilim, sanat ya da meslek alanında özel ve sınırlı bir kavramı karşılar. Aynı sözcük farklı cümlelerde bu üç işlevden farklılarını üstlenebilir. Bu nedenle önce sözcüğün cümlede neyi karşıladığını belirleyin."
    },
    {
      "heading": "Cümleler arası mantıksal bağlar",
      "body": "Neden-sonuç ilişkisinde bir olayın gerçekleşme gerekçesi bildirilir; amaç-sonuçta ise henüz gerçekleşip gerçekleşmediği kesin olmayan bir hedef için eylem yapılır. Koşul-sonuçta sonucun ortaya çıkması bir şartın gerçekleşmesine bağlıdır. Karşılaştırma, örneklendirme, tanımlama ve varsayım gibi anlatım işlevleri de cümlenin anlamını belirler. Çeldiriciler çoğu zaman birbirine yakın bağlaçlar kullanır; yalnızca bağlaca değil, iki yargı arasındaki gerçek ilişkiye bakın."
    }
  ],
  "tyt-tr-2": [
    {
      "heading": "Ana düşünce ve yardımcı düşünce",
      "body": "Ana düşünce, paragrafın bütününden çıkarılan temel yargıdır; konu ise paragrafın üzerinde durduğu genel alandır. Ana düşünceyi bulmak için girişteki konu tanıtımını, gelişmedeki gerekçeleri ve sonuçtaki vurguyu birlikte değerlendirin. Yardımcı düşünceler ana yargıyı açıklar, örnekler veya sınırlar; tek bir ayrıntıyı paragrafın ana düşüncesi yerine koymayın. Başlık sorularında paragrafın tamamını kapsayan, aşırı dar veya aşırı geniş olmayan ifadeyi seçin."
    },
    {
      "heading": "Paragrafın yapısı ve düşünceyi geliştirme",
      "body": "Giriş cümlesi genellikle önceki bir yargıya gönderme yapmadan konuyu başlatır. Gelişme bölümünde açıklama, örnek, karşılaştırma, tanık gösterme ve sayısal veriler kullanılabilir. Sonuç cümlesi düşünceyi toparlar; her paragrafta sonuç cümlesi bulunması zorunlu değildir. Cümle sıralama sorularında zamirlerin gönderimlerini, bağlaçları, zaman akışını ve genelden özele ilerlemeyi izleyin. Akışı bozan cümle, konuya yakın görünse bile paragrafın düşünce çizgisini keser."
    }
  ],
  "tyt-tr-3": [
    {
      "heading": "Ses olaylarını kök ve ek üzerinden inceleme",
      "body": "Ünlü düşmesi, ünlü daralması, ünsüz yumuşaması, ünsüz benzeşmesi ve kaynaştırma olayları sözcüğün kökü ile aldığı ek karşılaştırılarak bulunur. Örneğin ünlüyle başlayan ek geldiğinde p, ç, t, k sesleri bazı sözcüklerde b, c, d, ğ/g seslerine dönüşebilir; ancak her sözcükte bu değişim gerçekleşmez. Ses olayını belirlerken sözcüğün yazılışını ezberlemek yerine eklenme öncesi ve sonrası biçimleri karşılaştırın."
    },
    {
      "heading": "Yazım ve noktalama kararları",
      "body": "Bağlaç olan de/da ayrı, bulunma hâl eki olan -de/-da bitişik yazılır; bağlaç cümleden çıkarıldığında temel yapı korunur. Ki bağlacı ayrı, aitlik bildiren -ki çoğunlukla bitişik yazılır; birkaç kalıplaşmış istisna ayrıca öğrenilmelidir. Virgül eş görevli ögeleri ve ara sözleri ayırabilir; özne ile yüklem arasına gelişigüzel konmaz. Noktalı virgül, içinde virgül bulunan grupları ayırmada; iki nokta ise açıklama veya örnekten önce kullanılır."
    }
  ],
  "tyt-mat-1": [
    {
      "heading": "Sayı kümeleri ve işlem özellikleri",
      "body": "Doğal, tam, rasyonel, irrasyonel ve gerçek sayı kümelerinin kapsama ilişkisini bilin. Tek-çift işlemlerinde toplam ve çarpımın paritesini ayrı değerlendirin; negatif sayılarda çift kuvvetin pozitif sonuç verdiğini unutmayın. Asal sayı, 1'den büyük ve yalnızca 1'e ve kendisine bölünebilen doğal sayıdır; 1 asal değildir. Faktöriyel ve ardışık sayı sorularında tanım kümesini ve sıfırın özel durumunu kontrol edin."
    },
    {
      "heading": "Basamak değeri ve bölünebilme",
      "body": "İki veya üç basamaklı sayı gösterimlerinde rakamları basamak değerleriyle ayırın: ab = 10a+b. Rakamların farklı olması, sıfırın başta kullanılamaması ve rakamların toplamı gibi koşulları denkleme dönüştürün. 2, 5 ve 10 ile bölünebilme birler basamağına; 3 ve 9 ile bölünebilme rakamlar toplamına; 4 ve 8 ile bölünebilme son basamaklara bakılarak incelenir. Birden fazla koşul varsa hepsini aynı anda sağlayan sayıları arayın."
    }
  ],
  "tyt-mat-2": [
    {
      "heading": "Problemi matematiksel modele dönüştürme",
      "body": "Problemi çözmeden önce bilinmeyeni tanımlayın, verilenleri birimlerine göre tabloya yerleştirin ve isteneni açıkça yazın. Sayı ve yaş problemlerinde başlangıç ilişkisini denklemle ifade edin; kesir problemlerinde bütünü ortak payda veya uygun bir değişkenle temsil edin. Oran-orantıda iki niceliğin aynı yönde mi ters yönde mi değiştiğini kontrol edin. Yüzde değişimlerinde art arda uygulanan yüzdeler toplanmaz; her işlem yeni değer üzerinden yapılır."
    },
    {
      "heading": "Hareket, iş ve karışım problemleri",
      "body": "Hareket sorularında yol = hız × zaman bağıntısını kullanın; karşılıklı hareketlerde hızlar, aynı yönde hareketlerde uygun koşullarda hız farkı alınır. Ortalama hız, toplam yolun toplam süreye bölünmesidir; hızların aritmetik ortalaması her durumda doğru değildir. İşçi-havuz sorularında birim zamanda yapılan iş miktarlarını toplayın. Karışım sorularında saf madde miktarını toplam karışıma oranlayın. Sonuçları birim ve yaklaşık büyüklük bakımından kontrol edin."
    }
  ],
  "tyt-mat-3": [
    {
      "heading": "Fonksiyon kavramı ve grafik okuma",
      "body": "Fonksiyonda tanım kümesindeki her eleman görüntü kümesinde tam bir elemana eşlenir. Bir bağıntının fonksiyon olup olmadığını düşey doğru testiyle; bire bir olup olmadığını yatay doğru testiyle inceleyebilirsiniz. f(a), x yerine a yazılarak bulunur. Bileşke işleminde (f∘g)(x)=f(g(x)) olduğundan önce içteki g uygulanır. Ters fonksiyon için fonksiyonun bire bir ve örten olması gerekir; x ile y yer değiştirildikten sonra y yalnız bırakılır."
    },
    {
      "heading": "Polinomlar ve kalan teoremi",
      "body": "Polinomlarda terimlerin üsleri negatif olmayan tam sayılardır; katsayılar ve derece kavramları doğru okunmalıdır. P(x) polinomunun x−a ile bölümünden kalan P(a)'dır. Bir polinomun x−a ile tam bölünebilmesi için P(a)=0 olması gerekir. Çarpanlara ayırmada ortak çarpan, özdeşlikler ve kökler birlikte kullanılabilir. Soruda derece, katsayı veya kalan isteniyorsa gereksiz açılım yerine uygun değer yerleştirme çoğu zaman daha kısa ve güvenlidir."
    }
  ],
  "tyt-fiz-1": [
    {
      "heading": "Hareketi konum, hız ve ivmeyle tanımlama",
      "body": "Konum bir referans noktasına göre belirlenir; alınan yol skaler, yer değiştirme yönlü bir büyüklüktür. Ortalama sürat toplam yol/toplam zaman, ortalama hız ise yer değiştirme/zaman oranıdır. Konum-zaman grafiğinin eğimi hızı, hız-zaman grafiğinin eğimi ivmeyi verir. Hız-zaman grafiğinin altında kalan cebirsel alan yer değiştirmeyi verir. Grafiklerde eksenleri, birimleri ve yön işaretlerini okumadan yalnızca eğrinin görünüşüne göre karar vermeyin."
    },
    {
      "heading": "Newton yasaları ve kuvvet dengesi",
      "body": "Net kuvvet sıfırsa cisim duruyorsa durur, hareket ediyorsa sabit hızla hareketini sürdürür. Net kuvvet, kütle ve ivme arasındaki ilişki F_net=m·a'dır. Etki-tepki kuvvetleri eşit büyüklükte ve zıt yönlüdür ancak farklı cisimlere etki ettikleri için birbirini dengelemez. Sürtünme kuvveti temas yüzeyine paralel olup göreli kayma hareketine veya eğilimine karşı koyar. Serbest cisim diyagramında yalnızca incelenen cisme etkiyen kuvvetleri gösterin."
    }
  ],
  "tyt-fiz-2": [
    {
      "heading": "Elektrik devrelerinde akım, gerilim ve direnç",
      "body": "Akım, bir kesitten birim zamanda geçen yük miktarıdır; gerilim iki nokta arasındaki potansiyel farktır. Ohm yasası V=I·R bağıntısını verir. Seri bağlı dirençlerde akım aynı, gerilim dirençlerle orantılı paylaşılır; eşdeğer direnç toplanır. Paralel bağlı dirençlerde gerilim aynıdır, akım kollara ayrılır ve eşdeğer direnç tek tek dirençlerden küçüktür. Lamba parlaklığını karşılaştırırken yalnızca akımı değil, elektriksel gücü de değerlendirin."
    },
    {
      "heading": "Optik ve görüntü özellikleri",
      "body": "Işığın yansımasında gelme açısı yansıma açısına eşittir; açılar yüzeye değil normale göre ölçülür. Düzlem aynada görüntü sanal, düz, cisimle aynı boyda ve aynaya eşit uzaklıktadır. Küresel aynalarda çukur ve tümsek ayna için odak ve merkez konumları görüntü özelliklerini belirler. İnce kenarlı mercek ışınları toplar, kalın kenarlı mercek dağıtır. Işın çiziminde asal eksen, odak ve merkez noktalarını doğru işaretlemek işlem hatalarını önler."
    }
  ],
  "tyt-kim-1": [
    {
      "heading": "Atom modelleri ve tanecik yapısı",
      "body": "Atomun proton sayısı atom numarasını, proton ve nötron sayılarının toplamı kütle numarasını verir. Nötr atomda proton ve elektron sayıları eşittir; iyon oluşumunda elektron sayısı değişir, çekirdek değişmez. İzotopların proton sayıları aynı, nötron sayıları farklıdır; izobarların kütle numaraları aynıdır. Atom modelleri, deneysel bulgulara göre gelişmiştir; her modelin açıklayabildiği ve açıklayamadığı noktaları karşılaştırın."
    },
    {
      "heading": "Periyodik sistemde eğilimler",
      "body": "Periyodik tabloda aynı sütundaki elementler benzer değerlik elektron düzenleri nedeniyle benzer kimyasal özellikler gösterebilir. Bir periyotta soldan sağa etkin çekirdek çekimi genel olarak arttığından atom yarıçapı küçülür; elektronegatiflik ve iyonlaşma enerjisi genel olarak artar, ancak alt kabuk kararlılığı kaynaklı istisnalar bulunur. Grupta aşağı indikçe katman sayısı ve atom yarıçapı artar. İyon yarıçapını karşılaştırırken elektron sayısı kadar proton sayısını da dikkate alın."
    }
  ],
  "tyt-kim-2": [
    {
      "heading": "Kimyasal bağlar ve moleküller arası etkileşimler",
      "body": "İyonik bağ genellikle elektron alışverişiyle oluşan zıt yüklü iyonların elektrostatik çekimidir; kovalent bağ atomların elektron ortaklaşmasıyla kurulur. Metalik bağ, metal katyonları ile ortaklaşa hareket eden değerlik elektronları arasındaki çekimle açıklanır. Moleküller arasında London kuvvetleri, dipol-dipol etkileşimi ve uygun koşullarda hidrojen bağı görülebilir. Hidrojen bağı için H atomunun doğrudan F, O veya N atomuna bağlı olması gerekir."
    },
    {
      "heading": "Mol ve nicel kimya",
      "body": "Mol, tanecik sayısını makroskopik kütleyle ilişkilendiren birimdir; bir molde Avogadro sayısı kadar tanecik bulunur. n=m/M bağıntısında kütleyi mol kütlesine bölerek mol sayısını bulursunuz. Gaz hacmi hesaplarında sıcaklık ve basınç koşullarını mutlaka okuyun; 22,4 L/mol değeri yalnızca normal koşullardaki ideal gaz yaklaşımında kullanılır. Denklem denkleştirme, tepkime katsayılarının mol oranı olduğunu gösterir; kütle oranıyla karıştırılmamalıdır."
    }
  ],
  "tyt-biy-1": [
    {
      "heading": "Organik ve inorganik bileşikler",
      "body": "Su, mineraller, asitler, bazlar ve tuzlar inorganik bileşiklerdir. Karbonhidratlar öncelikle enerji; yağlar uzun süreli enerji depolama, zar yapısı ve ısı yalıtımı; proteinler yapı, enzim ve taşıma gibi görevler üstlenir. Nükleik asitler kalıtsal bilgiyi taşır, ATP hücresel enerji aktarımında kullanılır. Bir molekülün görevi yalnızca adından çıkarılmaz; yapısı, bağları ve hücredeki kullanım yeri birlikte değerlendirilir."
    },
    {
      "heading": "Hücre yapısı ve zar geçişleri",
      "body": "Prokaryot hücrelerde zarla çevrili çekirdek ve organeller bulunmaz; ökaryot hücrelerde çekirdek ve çeşitli zarlı organeller vardır. Hücre zarı seçici geçirgendir. Basit difüzyon ve kolaylaştırılmış difüzyon derişim farkı yönünde enerji harcamadan gerçekleşir; aktif taşıma enerji kullanarak maddeyi derişim farkına karşı taşıyabilir. Ozmoz, suyun seçici geçirgen zardan net geçişidir. Organel sorularında yapıyı görevle eşleştirin; tüm hücrelerin aynı organellere sahip olduğunu varsaymayın."
    }
  ],
  "tyt-tar-1": [
    {
      "heading": "İlk Türk devletlerinde yönetim ve toplum",
      "body": "İlk Türk devletlerinde kut anlayışı hükümdarlık yetkisinin Gök Tanrı tarafından verildiği inancına dayanır; ülkenin hanedan üyelerinin ortak malı sayılması taht mücadelelerini artırabilmiştir. İkili teşkilatta doğu ve batı kanatları yönetim kolaylığı amacıyla düzenlenmiştir. Kurultay danışma işlevi görür; töre yazısız hukuk kurallarını ifade eder. Ordu-millet anlayışı ve konargöçer yaşam, ekonomik ve toplumsal yapıyı birlikte etkilemiştir."
    },
    {
      "heading": "Millî Mücadele ve inkılaplar",
      "body": "Amasya Genelgesi mücadele gerekçesini, amacını ve yöntemini açıklayan temel belgedir. Erzurum Kongresi bölgesel toplanmasına karşın ulusal kararlar almıştır; Sivas Kongresi ise manda ve himayeyi reddeden ulusal örgütlenmeyi güçlendirmiştir. TBMM'nin açılması egemenliğin millete ait olduğu anlayışını kurumsallaştırmıştır. İnkılapları değerlendirirken kronoloji kadar hangi sorunu çözmeye yöneldiklerini ve hangi Atatürk ilkesiyle ilişkili olduklarını da belirleyin."
    }
  ],
  "tyt-cog-1": [
    {
      "heading": "Atmosfer, sıcaklık ve basınç",
      "body": "Atmosferde sıcaklık; enlem, yükselti, kara-deniz dağılışı, bakı ve nem gibi etkenlerle değişir. Yükseldikçe troposferde sıcaklık genel olarak azalır. Isınan hava genleşip yükselerek alçak basınç, soğuyan hava yoğunlaşıp alçalarak yüksek basınç oluşturabilir. Rüzgâr yüksek basınçtan alçak basınca doğru eser; yön ve hız üzerinde basınç farkı, Dünya'nın dönüşü ve yer şekilleri etkilidir. Mutlak nem, maksimum nem ve bağıl nem kavramlarını ayırın."
    },
    {
      "heading": "İzohips ve Türkiye'nin yer şekilleri",
      "body": "İzohips haritalarında aynı eğri üzerindeki noktaların yükseltisi aynıdır; eğrilerin sıklaştığı yerde eğim artar. Kapalı eğriler tepeyi veya çukuru gösterebilir; akarsu vadilerinde izohipslerin yaptığı V şeklinin ucu kaynağa, yani yukarı çığır yönüne bakar. Türkiye'de Kuzey Anadolu ve Toros dağları kıyıya paralel uzanırken Ege'de dağlar kıyıya dik uzanır. Bu uzanış kıyı- iç kesim ulaşımını, iklimi ve tarım alanlarını etkiler."
    }
  ],
  "ayt-mat-1": [
    {
      "heading": "Türev ve geometrik anlamı",
      "body": "Türev, bir fonksiyonun değişim hızını ve grafiğin teğet eğimini ifade eder. Sabit fonksiyonun türevi sıfır, x^n fonksiyonunun türevi n·x^(n−1)'dir. Toplam, çarpım, bölüm ve bileşke kuralları farklı işlem yapıları için kullanılır. x=a noktasındaki teğet eğimi f'(a), teğet denklemi y−f(a)=f'(a)(x−a) biçimindedir. Türevli olmak sürekliliği gerektirir; ancak süreklilik tek başına türevlenebilirliği garanti etmez."
    },
    {
      "heading": "Artma-azalma ve ekstremum",
      "body": "f'(x)>0 olan aralıklarda fonksiyon artan, f'(x)<0 olan aralıklarda azalandır. Yerel maksimum ve minimum adayları türevin sıfır olduğu veya türevin bulunmadığı iç noktalar arasından belirlenir; işaret değişimi kontrol edilmeden her kritik nokta ekstremum sayılmaz. Optimizasyon problemlerinde önce değişkenler arasındaki bağıntıyı kurun, tek değişkenli hedef fonksiyon elde edin ve tanım aralığını dikkate alın. Uç noktalar kapalı aralıkta ayrıca kontrol edilmelidir."
    }
  ],
  "ayt-mat-2": [
    {
      "heading": "Logaritmanın tanımı ve kuralları",
      "body": "log_a(x)=y ifadesi a^y=x anlamına gelir. Gerçek logaritma için taban a>0 ve a≠1, logaritmanın içi x>0 olmalıdır. Çarpımın logaritması toplam, bölümün logaritması fark; kuvvetin logaritması üs ile çarpım verir. log_a(b)=ln(b)/ln(a) taban değiştirme bağıntısıdır. Toplama ve çıkarma işlemlerini logaritmanın içine dağıtmak gibi hatalardan kaçının; kurallar yalnızca tanımlı ifadelerde uygulanır."
    },
    {
      "heading": "Aritmetik ve geometrik diziler",
      "body": "Aritmetik dizide ardışık terimlerin farkı sabittir; genel terim a_n=a_1+(n−1)d olur. İlk n terimin toplamı n(a_1+a_n)/2 ile hesaplanır. Geometrik dizide ardışık terimlerin oranı sabittir; genel terim a_n=a_1·r^(n−1) biçimindedir. Dizi sorularında verilen terim numarasını doğru kullanın; n'inci terim ile ilk n terimin toplamını karıştırmayın. Oran negatif veya kesirli olabilir."
    }
  ],
  "ayt-edb-1": [
    {
      "heading": "Divan şiirinin biçim ve söz dünyası",
      "body": "Divan şiirinde aruz ölçüsü, mazmunlar, ağır ve sanatlı söyleyiş öne çıkar. Gazel çoğunlukla aşk, güzellik ve tasavvuf temalarını işler; beyitlerle kurulur ve matla beytiyle başlar. Kaside genellikle bir kişiyi veya değeri övmek amacıyla yazılır; nesib, girizgâh, methiye, fahriye ve dua gibi bölümleri bulunabilir. Mesnevi, her beyti kendi arasında kafiyeli olduğu için uzun hikâyelerin anlatımına elverişlidir. Nazım biçimi ile nazım türünü birbirine karıştırmayın."
    },
    {
      "heading": "Tanzimat'ın iki dönemini ayırt etme",
      "body": "Tanzimat'ın birinci döneminde toplumsal fayda, hak, adalet, özgürlük ve vatan gibi temalar öne çıkar; dilin sadeleşmesi amaçlanır. İkinci dönemde bireysel konular, estetik kaygı ve sanat için sanat anlayışı güçlenir; dil daha ağırlaşabilir. Şinasi, Namık Kemal, Ziya Paşa ilk dönem; Recaizade Mahmut Ekrem, Abdülhak Hamit Tarhan ve Muallim Naci ikinci dönemle ilişkilendirilir. Eser-sanatçı eşleştirmelerinde dönem özelliğini ipucu olarak kullanın."
    }
  ],
  "ayt-edb-2": [
    {
      "heading": "Servetifünun edebiyatının özellikleri",
      "body": "Servetifünun topluluğu, özellikle Tevfik Fikret ve Cenap Şahabettin'in şiirleri ile Halit Ziya Uşaklıgil ve Mehmet Rauf'un romanlarıyla tanınır. Batılı nazım biçimleri, ağır ve süslü dil, bireysel temalar ve güçlü tasvirler öne çıkar. Roman tekniği önceki dönemlere göre gelişmiştir; mekân ve psikolojik çözümlemeler ayrıntılanır. Halit Ziya'nın Mai ve Siyah ile Aşk-ı Memnu eserlerini, Mehmet Rauf'un Eylül romanını ayrı ayrı hatırlayın."
    },
    {
      "heading": "Fecriati topluluğu ve edebî devamlılık",
      "body": "Fecriati, kısa ömürlü bir topluluk olmakla birlikte “Sanat şahsi ve muhteremdir.” anlayışıyla anılır. Ahmet Haşim topluluğun en belirgin şairidir; sembolist ve empresyonist etkiler şiirinde görülür. Fecriati üyelerinin önemli bir bölümü daha sonra Millî Edebiyat çevresine yönelmiştir. Dönemleri karşılaştırırken yalnızca sanat anlayışını değil, dil, tür, temsilci ve eser özelliklerini birlikte ele alın; aynı sanatçının zaman içinde değişen çizgisini göz önünde bulundurun."
    }
  ],
  "ayt-edb-3": [
    {
      "heading": "Millî Edebiyat'ın dil ve düşünce çizgisi",
      "body": "Millî Edebiyat hareketinde sade Türkçe, millî kaynaklara yönelme ve toplumsal meseleleri işleme öne çıkar. Ömer Seyfettin dilde sadeleşmenin ve yeni hikâyeciliğin; Ziya Gökalp düşünce ve toplum kuramının; Mehmet Emin Yurdakul millî şiirin temsilcileri arasında sayılır. Romanlarda Anadolu, savaş, göç, yanlış Batılılaşma ve toplumsal dönüşüm gibi temalar işlenir. Sanatçıların eserlerini yalnızca dönem etiketiyle değil, konu ve anlatım özellikleriyle eşleştirin."
    },
    {
      "heading": "Cumhuriyet romanında tema ve teknik",
      "body": "Cumhuriyet döneminde roman, köy ve kasaba yaşamından bireyin iç dünyasına, tarihî olaylardan toplumsal değişime kadar geniş bir alanı kapsar. Yakup Kadri, Halide Edip ve Reşat Nuri erken Cumhuriyet romanında; Peyami Safa psikolojik çözümlemede; Sabahattin Ali toplumsal gerçekçi anlatıda öne çıkan isimlerdir. Eser sorularında karakter, mekân, tema ve yazarın diğer eserleri arasındaki ipuçlarını birlikte değerlendirin. Aynı yazarın farklı romanlarını konu bakımından ayırt etmeyi öğrenin."
    }
  ],
  "ayt-edb-4": [
    {
      "heading": "İlk İslami Türkçe eserlerin tarihsel bağlamı",
      "body": "Karahanlı döneminde ortaya çıkan ilk İslami Türkçe eserler, eski Türk kültürü ile İslam düşüncesinin birleştiği geçiş dönemini yansıtır. Kutadgu Bilig, Yusuf Has Hacip'in hükümdara ve devlet yönetimine öğütler verdiği siyasetname niteliğinde mesnevisidir. Divânu Lügâti't-Türk, Kaşgarlı Mahmut tarafından Araplara Türkçe öğretmek ve Türkçenin söz varlığını tanıtmak amacıyla hazırlanmıştır. Eserlerin yazılış amacı, türü ve muhatabı temel ayırt edici özelliklerdir."
    },
    {
      "heading": "Eser-yazar eşleştirmeleri ve içerik",
      "body": "Atabetü'l-Hakayık, Edip Ahmet Yükneki'ye bağlanan ahlaki ve öğretici bir eserdir. Divan-ı Hikmet, Ahmet Yesevi'nin hikmet geleneğiyle ilişkilidir ve tasavvufi öğütler içerir. Bu eserleri birbirinden ayırmak için yazarın adını tek başına ezberlemek yerine içerik ve amaçla eşleştirin: devlet yönetimi Kutadgu Bilig'i, sözlük ve Türk boyları Divânu Lügâti't-Türk'ü, ahlak Atabetü'l-Hakayık'ı, tasavvufi hikmetler Divan-ı Hikmet'i çağrıştırır."
    }
  ],
  "lgs-mat-1": [
    {
      "heading": "Çarpanlar, katlar ve aralarında asallık",
      "body": "Bir sayının pozitif bölenleri ve asal çarpanları sayının yapısını gösterir. EBOB, iki veya daha fazla sayının ortak bölenlerinin en büyüğüdür; EKOK ortak katların en küçüğüdür. Eşit gruplara ayırma ve en büyük parça uzunluğu sorularında çoğunlukla EBOB, farklı aralıklarla tekrar karşılaşma sorularında EKOK kullanılır. Aralarında asal sayıların EBOB'u 1'dir; iki sayının çarpımı EBOB ile EKOK'un çarpımına eşittir."
    },
    {
      "heading": "Üslü ifadeler ve bilimsel gösterim",
      "body": "Aynı tabanlı üslü ifadelerde çarpma üsleri toplama, bölme üsleri çıkarma; kuvvetin kuvvetinde üsleri çarpma kuralı uygulanır. Sıfırıncı kuvvet, taban sıfır değilse 1'dir. Bilimsel gösterim a×10^n biçimindedir ve 1≤a<10 koşulunu sağlar. Çok büyük ve çok küçük sayıları karşılaştırırken önce 10'un kuvvetlerini, eşitse katsayıları değerlendirin. İşlemde negatif üslerin ters alma anlamı taşıdığını unutmayın."
    }
  ],
  "lgs-tr-1": [
    {
      "heading": "Fiilimsilerin türleri ve görevleri",
      "body": "Fiilimsiler fiilden türeyen ancak cümlede isim, sıfat veya zarf görevinde kullanılan sözcüklerdir; kip ve kişi eki alarak çekimli fiil olmazlar. İsim-fiiller -ma/-me, -mak/-mek ve -ış/-iş ekleriyle; sıfat-fiiller farklı zaman ve kişi dışı eklerle; zarf-fiiller ise eylemin durumunu veya zamanını bildiren eklerle kurulur. Ek biçimine bakıp karar vermek yeterli değildir; sözcüğün cümledeki görevini ve kalıplaşmış isim olup olmadığını inceleyin."
    },
    {
      "heading": "Cümlenin ögelerini bulma sırası",
      "body": "Öge çözümlemesinde önce yüklem bulunur; ardından yükleme kim/ne sorularıyla özne, neyi/kimi sorularıyla belirtili nesne, ne sorusuyla belirtisiz nesne ve nereye/nerede/nereden sorularıyla yer tamlayıcısı belirlenir. Zaman, durum, miktar ve sebep bildiren ögeler zarf tümlecidir. Soruları doğrudan sözcüklere değil yükleme yöneltin. Bir söz grubunu bölmeden, cümlede birlikte görev yapan ifadeyi tek öge olarak değerlendirin."
    }
  ],
  "lgs-ing-1": [
    {
      "heading": "Invitation ve refusal kalıpları",
      "body": "Davet ederken “Would you like to…?”, “Do you want to…?” ve “How about…?” kalıpları kullanılır. Kabulde “That sounds great” veya “I'd love to” gibi ifadeler; nazik reddetmede “I'd love to, but…” ve ardından mazeret bildiren cümleler görülür. How about sonrasında isim veya -ing biçimi gelebilir. Diyalog sorularında yalnızca tek cümleyi değil, konuşmacıların amacı ve önceki-sonraki replikler arasındaki tutarlılığı inceleyin."
    },
    {
      "heading": "Preferences ve günlük iletişim",
      "body": "Tercih bildirirken prefer A to B, would rather A than B ve like … better than … kalıpları kullanılabilir. Sıklık zarfları always, usually, often, sometimes, rarely ve never genel alışkanlık sıklığını ifade eder; çoğunlukla ana fiilden önce, be fiilinden sonra gelir. How often sorusu sıklık bilgisi ister. Diyalogda zaman, kişi ve olumlu-olumsuz anlam uyumuna dikkat edin; daveti reddeden bir cevabı kabul bildiren seçenekle karıştırmayın."
    }
  ],
  "kpss-tar-1": [
    {
      "heading": "Osmanlı merkez teşkilatı ve görevliler",
      "body": "Divan-ı Hümayun devlet işlerinin görüşüldüğü merkezî danışma ve karar organıdır. Sadrazam padişahın vekili olarak yürütmede en yetkili görevlidir; kazasker adli ve eğitim işlerinde, defterdar mali işlerde, nişancı yazışma ve arazi kayıtlarında görev alır. İlmiye, seyfiye ve kalemiye sınıflarının görev alanlarını karşılaştırın. Kurumların tarih içinde değiştiğini, klasik dönem görev tanımlarının her yüzyıla aynen uygulanamayacağını unutmayın."
    },
    {
      "heading": "Dirlik, tımar ve toplumsal düzen",
      "body": "Dirlik sistemi devlet gelirlerinin hizmet karşılığı görevlilere tahsis edilmesine dayanır; gelir düzeyine göre has, zeamet ve tımar olarak sınıflandırılır. Tımar sahibi, belirli yükümlülükler karşılığında vergi gelirini toplar ve cebelü yetiştirme gibi askerî sorumluluklar üstlenir. Bu düzen tarımsal üretimin devamını, taşra yönetimini ve askerî sistemi birbirine bağlar. Hukukta şer'i ve örfi kaynakları, eğitimde medrese ve saray okullarını ayrı başlıklar hâlinde değerlendirin."
    }
  ],
  "kpss-cog-1": [
    {
      "heading": "Türkiye'nin matematik ve özel konumu",
      "body": "Türkiye 36°–42° kuzey paralelleri ile 26°–45° doğu meridyenleri arasında yer alır. Matematik konum enlem ve boylamın sonuçlarını; özel konum ise kıtalar, denizler, boğazlar, komşular ve yer şekilleriyle ilişkileri açıklar. Doğu-batı arasında 19 meridyen farkı yerel saat farkı oluşturur. Enlem sıcaklık, gölge boyu ve gece-gündüz sürelerini; boylam yerel saati etkiler. Özel konumun ulaşım, ticaret ve jeopolitik sonuçlarını ayrı değerlendirin."
    },
    {
      "heading": "Ekonomik coğrafya ve kaynak dağılışı",
      "body": "Türkiye'de maden, enerji, tarım ve sanayi faaliyetlerinin dağılışı jeolojik yapı, iklim, yer şekilleri, su kaynakları ve ulaşım koşullarıyla ilişkilidir. Bor yatakları önemli rezerv alanları oluşturur; linyit, taş kömürü, petrol ve doğal gazın çıkarım alanları farklıdır. Bir ekonomik faaliyetin dağılışını tek bir etkene bağlamayın. Harita sorularında lejantı, ölçeği ve gösterilen veri türünü okuyup dağılışı nedenleriyle eşleştirin."
    }
  ]
,
  "tyt-mat-4": [
    {
      "heading": "Üçgenlerde açı-kenar ilişkileri ve benzerlik",
      "body": "Üçgende iç açılar toplamı 180 derecedir; dış açı kendisine komşu olmayan iki iç açının toplamına eşittir. Büyük açının karşısında büyük kenar bulunur. Dik üçgende Pisagor bağıntısı uygulanır. Benzer üçgenlerde karşılıklı açılar eşit, karşılıklı kenarların oranı sabittir. Soruda önce eş açıları işaretleyin, sonra karşılıklı kenarları doğru eşleştirip oran kurun."
    }
  ],
  "tyt-mat-5": [
    {
      "heading": "Veri analizi, grafik ve olasılık",
      "body": "Tablo ve grafik sorularında önce başlık, eksen, birim ve ölçeği okuyun; ardından yalnızca sorulan değişkeni karşılaştırın. Aritmetik ortalama toplamın veri sayısına bölünmesiyle, açıklık en büyük değer ile en küçük değerin farkıyla bulunur. Eş olasılıklı durumlarda olasılık, istenen durum sayısının tüm olası durumlara oranıdır. Yüzdelerle verilen verileri gerçek sayıya dönüştürmeden kıyaslamayın."
    }
  ],
  "tyt-fiz-3": [
    {
      "heading": "İş, enerji, basınç ve kaldırma kuvveti",
      "body": "Bir kuvvetin yaptığı iş, kuvvetin hareket doğrultusundaki bileşeni ile yer değiştirmenin çarpımıdır. Net iş cismin kinetik enerji değişimine eşittir. Sürtünmesiz sistemlerde mekanik enerji korunur; sürtünme varsa mekanik enerjinin bir bölümü ısıya dönüşür. Katı basıncı kuvvetle doğru, temas alanıyla ters orantılıdır. Durgun sıvı basıncı derinlik, yoğunluk ve yerçekimine bağlıdır; kabın biçimine bağlı değildir."
    }
  ],
  "tyt-kim-3": [
    {
      "heading": "Karışımlar ve ayırma yöntemleri",
      "body": "Karışımlar homojen veya heterojen olabilir. Ayırma yöntemi bileşenlerin fiziksel özellik farkına göre seçilir: süzme tanecik boyutu, damıtma kaynama noktası, ayırma hunisi yoğunluk ve çözünmezlik farkından yararlanır. Tuzlu sudan saf su elde etmek için su buharlaştırılıp yoğunlaştırılır. Asit-baz sorularında pH ölçeğini ve sıcaklık koşulunu dikkate alın; 25 derecede pH 7'nin altı asidik, üstü baziktir."
    }
  ],
  "tyt-biy-2": [
    {
      "heading": "Mitoz, mayoz ve kalıtımın temelleri",
      "body": "Mitoz, büyüme ve doku onarımında görev alır; oluşan hücrelerin kromozom sayısı ana hücreyle aynıdır. Mayoz, üreme ana hücrelerinde kromozom sayısını yarıya indirir ve parça değişimi ile bağımsız dağılım sayesinde genetik çeşitliliği artırır. Mitoz ve mayozu karşılaştırırken bölünme sayısı, oluşan hücre sayısı, kromozom sayısı ve kalıtsal benzerlik ölçütlerini ayrı ayrı değerlendirin."
    }
  ],
  "tyt-tar-2": [
    {
      "heading": "Osmanlı kurumları ve Millî Mücadele süreci",
      "body": "Osmanlı tımar sistemi, taşrada vergi gelirlerinin hizmet karşılığı tahsis edilmesini ve asker yetiştirilmesini birlikte sağlar. Merkez ve taşra teşkilatındaki görevleri birbirine karıştırmamak gerekir. Millî Mücadele'de bölgesel direniş cemiyetleri kongrelerle ortak hedef etrafında birleşmiş, TBMM'nin açılması ulusal egemenliği kurumsallaştırmıştır. Tarih sorularında olayları yalnızca ezberlemeyin; neden, amaç ve sonuç ilişkisini kurun."
    }
  ],
  "tyt-cog-2": [
    {
      "heading": "Nüfus, göç ve yerleşme coğrafyası",
      "body": "Nüfus dağılışında iklim, yükselti, su kaynakları ve yer şekilleri gibi doğal faktörlerin yanında sanayi, ulaşım, ticaret ve hizmetler gibi beşerî faktörler etkilidir. Göç, nüfusun yaş ve cinsiyet yapısını, iş gücünü ve kentleşmeyi değiştirir. Yerleşme sorularında doğal koşulların yerleşmeyi sınırladığı alanlarla ekonomik çekim merkezlerini ayırın. İklim-bitki örtüsü ilişkisini değerlendirirken sıcaklık ve yağışın mevsim içindeki dağılışına bakın."
    }
  ],
  "tyt-fel-1": [
    {
      "heading": "Felsefenin temel alanları ve akıl yürütme",
      "body": "Felsefe; varlık, bilgi, ahlak, sanat, siyaset ve din gibi alanlarda temel kavramları ve gerekçeleri sorgular. Rasyonalizm aklı, empirizm deneyimi bilginin kaynağı olarak öne çıkarır. Ahlak felsefesinde faydacılık eylemleri sonuçları ve sağladığı yarar üzerinden değerlendirir. Bir görüşü tanırken yalnızca anahtar kelimeye değil, savunduğu bilgi ölçütüne ve argümanın mantıksal yapısına odaklanın."
    }
  ],
  "tyt-din-1": [
    {
      "heading": "İnanç, ibadet ve ahlaki sorumluluk",
      "body": "Tevhit, Allah'ın birliğini ve eşsizliğini ifade eder. İbadetler yalnızca biçimsel uygulamalar değildir; bireyin sorumluluk, sabır, paylaşma ve dayanışma bilincini de güçlendirir. Kul hakkı, başkasının maddi veya manevi hakkını gözetmeyi gerektirir. Dinî metin ve örnek olay sorularında kavramı bağlamıyla birlikte okuyun; niyet, davranış ve sonuç arasındaki ilişkiyi ayırt edin."
    }
  ],
  "ayt-mat-3": [
    {
      "heading": "Belirli integral ve alan yorumu",
      "body": "Belirsiz integral türev alma işleminin tersidir ve bir fonksiyon ailesini verir. Belirli integral, üst sınırda bulunan ilkel fonksiyon değeri ile alt sınırdaki değerin farkıdır. Eğrinin x ekseninin altında kalan bölümü integralde negatif katkı yapar; geometrik alan isteniyorsa işaret dikkate alınarak mutlak değerli alanlar toplanır. İntegral sorularında sınırları, fonksiyonun işaretini ve istenenin net alan mı geometrik alan mı olduğunu belirleyin."
    }
  ],
  "ayt-mat-4": [
    {
      "heading": "Trigonometri ve analitik geometri",
      "body": "Birim çember, trigonometrik oranların işaretini ve temel değerlerini belirlemek için kullanılır. Sinüs ve kosinüs arasında sin²x + cos²x = 1 özdeşliği vardır. Analitik geometride iki nokta arasındaki uzaklık Pisagor bağıntısıyla, doğru eğimi ise koordinat farklarının oranıyla bulunur. Soruda açı bölgesini ve koordinat işaretlerini kontrol edin; özdeşliği kullanmadan önce açının hangi aralıkta olduğunu belirleyin."
    }
  ],
  "ayt-fiz-1": [
    {
      "heading": "Elektrik, manyetizma ve dalgalar",
      "body": "Elektrik alan, pozitif deneme yüküne etki eden kuvvetin yönüyle tanımlanır; potansiyel ise birim yük başına elektriksel potansiyel enerjidir. Manyetik akı değişimi elektromanyetik indüksiyon oluşturur ve Lenz yasası indüklenen etkinin değişime karşı koyduğunu söyler. Dalgalarda hız, frekans ile dalga boyunun çarpımına eşittir. Vektörel alanlarda yön, skaler büyüklüklerde işaret ve referans noktası ayrımını koruyun."
    }
  ],
  "ayt-kim-1": [
    {
      "heading": "Kimyasal denge ve elektrokimya",
      "body": "Denge hâlindeki bir sistemde ileri ve geri tepkimelerin hızları eşittir; derişimler sabit kalır, ancak tepkime durmaz. Le Châtelier ilkesine göre sistem dış etkiyi azaltacak yönde tepki verir. Gaz tepkimelerinde basınç artışı, gaz mol sayısının az olduğu tarafı destekler. Galvanik hücrede yükseltgenme anotta, indirgenme katotta gerçekleşir ve elektronlar dış devrede anottan katoda akar."
    }
  ],
  "ayt-biy-1": [
    {
      "heading": "Genetik, fotosentez ve popülasyon dinamikleri",
      "body": "Monohibrit çaprazlamalarda alel ayrılmasını Punnett karesiyle gösterin; Aa x Aa çaprazlamasında genotip oranı 1:2:1, çekinik fenotip olasılığı tam baskınlıkta dörtte birdir. Fotosentezin ışığa bağımlı evresinde su parçalanır ve oksijen açığa çıkar; karbon bağlanması Calvin döngüsünde gerçekleşir. Popülasyon büyümesi kaynaklarla sınırlanır; taşıma kapasitesi ortamın sürdürülebilir biçimde destekleyebileceği birey sayısını ifade eder."
    }
  ],
  "ayt-tar1-1": [
    {
      "heading": "Osmanlı modernleşmesi ve ulusal egemenlik",
      "body": "Tanzimat Fermanı can, mal ve namus güvenliği ile vergilendirme ve askerlikte düzenleme vaatleri içerir. Islahat ve meşrutiyet hareketleri devletin yönetim ve hukuk yapısını dönüştürme arayışlarıdır. Millî Mücadele döneminde Misakımillî, bağımsızlık ve ulusal sınırlar konusundaki temel hedefleri ortaya koymuştur. Belgeleri değerlendirirken ilan edildiği koşulları, hedeflediği kesimleri ve uygulamadaki sonuçlarını birlikte ele alın."
    }
  ],
  "ayt-tar2-1": [
    {
      "heading": "20. yüzyıl dünya tarihi ve Türk dış politikası",
      "body": "Soğuk Savaş, iki kutuplu güç dengesi ve ideolojik rekabet çevresinde şekillenmiştir. NATO kolektif savunma ilkesine dayalı bir ittifaktır; uluslararası kuruluşların amaçları ve üyelik koşulları birbirinden farklıdır. Türkiye'nin dış politikasında güvenlik, bölgesel istikrar ve çok taraflı diplomasi başlıkları öne çıkar. Güncel tarih sorularında olayın tarihini, taraflarını ve uluslararası sonuçlarını aynı zaman çizelgesinde değerlendirin."
    }
  ],
  "ayt-cog1-1": [
    {
      "heading": "Nüfus politikaları ve ekonomik faaliyetler",
      "body": "Nüfus politikaları doğum, ölüm, göç ve yaş yapısındaki değişimlere göre şekillenir. Ekonomik faaliyetlerin dağılışında ham madde, enerji, iş gücü, pazar ve ulaşım maliyetleri birlikte etkilidir. Sanayi tesisleri ham maddeye veya pazara yakınlık gibi farklı avantajları gözetebilir. Bölgesel kalkınma sorularında yalnızca üretim miktarını değil, istihdamı, erişilebilirliği ve çevresel etkileri de karşılaştırın."
    }
  ],
  "ayt-cog2-1": [
    {
      "heading": "Çevre sorunları ve sürdürülebilir kaynak yönetimi",
      "body": "Orman kaybı toprağın bitki örtüsüyle korunmasını azaltır; erozyon, yüzey akışı ve taşkın riskini artırabilir. Barajlar su yönetimine katkı sağlarken sediment birikimi ve ekosistem değişimi gibi sonuçlar da doğurabilir. Sürdürülebilirlik, doğal kaynakların bugünkü ihtiyaçları karşılarken gelecek kuşakların olanaklarını tüketmemesidir. Çevre sorunlarını neden, etki ve çözüm ölçekleriyle inceleyin."
    }
  ],
  "ayt-fel-1": [
    {
      "heading": "Psikoloji, sosyoloji ve mantık ilişkisi",
      "body": "Psikoloji bireyin davranış ve zihinsel süreçlerini, sosyoloji toplumsal ilişkileri ve kurumları inceler; mantık ise doğru akıl yürütmenin biçimsel koşullarını araştırır. Olumlu pekiştirme bir davranışın ardından ödüllendirici uyaran sunarak davranışın tekrarlanma olasılığını artırır. Tümdengelim genel bir öncülden özel sonuca ilerler. Sorularda disiplinin incelediği düzeyi ve kullanılan yöntemi ayırt edin."
    }
  ],
  "ayt-din-1": [
    {
      "heading": "Kur'an yorumunda bağlam ve düşünce gelenekleri",
      "body": "Dinî metinleri yorumlarken ayetin dil özellikleri, iniş bağlamı, metnin bütünü ve temel kaynaklarla ilişkisi dikkate alınır. Farklı yorumlar bilgi birikimi, yöntem, tarihsel koşullar ve önceliklerdeki farklılıklardan kaynaklanabilir. Bir kavramı tek cümlelik tanıma indirgemek yerine metindeki işleviyle değerlendirin. Yorum sorularında bağlamdan koparılan ifadelerle metnin genel ilkeleri arasında tutarlılık arayın."
    }
  ],
  "lgs-tr-2": [
    {
      "heading": "Paragraf çıkarımı ve sözel mantık",
      "body": "Paragraf sorularında doğru çıkarım, metinde açıkça verilen bilgilerden veya bunların zorunlu mantıksal sonuçlarından oluşur. Kişisel bilgi ve varsayım eklemek çeldiricilere yöneltebilir. Sözel mantıkta önce kesin koşulları, sonra olasılıklı ilişkileri tabloya aktarın; bir yerleştirme yapıldığında diğer koşulları yeniden kontrol edin. Ana düşünceyi bulurken tek bir örneğe değil, paragrafın tamamına dayanın."
    }
  ],
  "lgs-mat-2": [
    {
      "heading": "Cebirsel ifadeler ve doğrusal ilişkiler",
      "body": "Cebirsel ifadelerde benzer terimler aynı değişken ve üs yapısına sahip olan terimlerdir; katsayıları toplanıp çıkarılabilir. Günlük yaşam problemlerinde bilinmeyeni tanımlayın, verilen ilişkileri denklem veya eşitsizliğe dönüştürün. Sabit hızda alınan yol zamanla doğru orantılıdır. Tablo ve grafiklerde ölçek, başlangıç değeri ve birimleri kontrol ederek doğrusal artış ile sabit değişimi ayırt edin."
    }
  ],
  "lgs-fen-1": [
    {
      "heading": "DNA, basınç, kuvvet ve elektrik",
      "body": "DNA'da adenin timinle, guanin sitozinle eşleşir; genler kalıtsal özelliklerle ilgili DNA bölümleridir. Katı basıncı uygulanan kuvvet arttığında artar, temas alanı büyüdüğünde azalır. Mevsimler Dünya'nın eksen eğikliği ve Güneş çevresindeki dolanımıyla oluşur. Seri elektrik devresinde tek bir elemanın devreden çıkarılması akım yolunu keser. Deney sorularında bağımsız, bağımlı ve kontrol edilen değişkenleri ayırın."
    }
  ],
  "lgs-ink-1": [
    {
      "heading": "Millî Mücadele ve Atatürk inkılapları",
      "body": "Sivas Kongresi, bölgesel direniş örgütlerini ulusal bir yapı altında birleştirmiştir. TBMM'nin açılması egemenliğin millete ait olduğu ilkesini temsil eder. Lozan Antlaşması yeni Türk devletinin bağımsızlığını uluslararası alanda tanıtan temel belgedir. Tevhid-i Tedrisat Kanunu eğitim kurumlarını ortak bir sistem altında toplamayı amaçlamıştır. İnkılap sorularında hedeflenen toplumsal dönüşümü ve uygulamanın sonucunu ilişkilendirin."
    }
  ],
  "lgs-din-1": [
    {
      "heading": "Kader, irade ve toplumsal dayanışma",
      "body": "Kader ve kaza kavramları Allah'ın bilgisi ve yaratmasıyla ilişkilendirilir; insan ise kendi iradesiyle tercih ettiği davranışlardan sorumludur. Zekât ve sadaka paylaşma, yardımlaşma ve toplumsal dayanışmayı güçlendirir. Sorumluluk sorularında insanın seçme gücü, bilgi ve imkân koşullarını birlikte değerlendirin. Dinî kavramları günlük yaşam örnekleriyle eşleştirirken kavramın temel anlamını koruyun."
    }
  ],
  "lgs-ing-2": [
    {
      "heading": "Invitations, preferences and short dialogues",
      "body": "Would you like to...? and Do you want to...? are common invitation forms. Accepting responses include I'd love to and That sounds great; polite refusals often use I'd love to, but followed by a reason. Read the whole dialogue before selecting an option: the response must match the speaker's intention, tense and positive or negative meaning. Pay attention to time expressions and whether the speaker is asking, inviting or making a suggestion."
    }
  ],
  "kpss-tur-1": [
    {
      "heading": "Paragraf, anlam ve anlatım bütünlüğü",
      "body": "Paragrafın ana düşüncesi, metnin tamamını kapsayan temel yargıdır; yardımcı düşünceler bu yargıyı açıklar veya örnekler. Cümlede anlam sorularında neden, amaç, koşul, karşılaştırma ve varsayım ilişkilerini ayırt edin. Anlatım bütünlüğü sorularında zamirlerin gönderimini, bağlaçları ve konu akışını izleyin. Seçeneklerde metinde bulunmayan genellemeler veya kapsamı gereksiz daraltan ifadeler çeldirici olabilir."
    }
  ],
  "kpss-mat-1": [
    {
      "heading": "Oran, yüzde ve problem çözme",
      "body": "Oran, aynı türden iki çokluğun bölümüyle karşılaştırılmasını sağlar; orantıda iki oranın eşitliği söz konusudur. Yüzde değişimlerde başlangıç değerini 100 birim kabul etmek işlemleri kolaylaştırır. Ardışık yüzde artış ve azalışları tek bir yüzde gibi doğrudan toplamayın; her değişimi yeni değer üzerinden uygulayın. Problemi çözerken bilinmeyeni tanımlayın, birimleri eşitleyin ve sonucu verilen koşullarla kontrol edin."
    }
  ],
  "kpss-tar-2": [
    {
      "heading": "Türk-İslam devletleri ve Osmanlı kurumları",
      "body": "İkta sistemi, belirli kamu hizmetleri karşılığında devlet gelirlerinin görevlilere tahsis edilmesine dayanır. Osmanlı merkez teşkilatında Divan-ı Hümayun farklı yönetim işlerinin görüşüldüğü organdır; kazasker, defterdar ve nişancının görevleri farklıdır. Kurumların adlarını ezberlemek kadar hangi ihtiyacı karşıladıklarını ve zaman içinde nasıl değiştiklerini bilmek de önemlidir. Karşılaştırma sorularında dönem ve yönetim yapısını esas alın."
    }
  ],
  "kpss-cog-2": [
    {
      "heading": "Türkiye'nin fiziki ve ekonomik coğrafyası",
      "body": "Türkiye'de iklim, yer şekilleri, yükselti ve denize uzaklık tarım ürünlerinin dağılışını etkiler. Karadeniz kıyılarında dağların kıyıya paralel uzanması orografik yağışı artırabilir. Yerel saat hesaplarında her meridyen arasında dört dakika fark bulunur; doğuya gidildikçe yerel saat ileridir. Harita sorularında yön, ölçek, lejant ve koordinat bilgisini birlikte kullanın."
    }
  ],
  "kpss-vat-1": [
    {
      "heading": "Anayasa, temel haklar ve kuvvetler ayrılığı",
      "body": "Yasama yetkisi TBMM'ye aittir ve devredilemez. Temel hak ve özgürlükler ancak Anayasa'da belirtilen sebeplerle ve kanunla sınırlanabilir; sınırlama demokratik toplum düzeninin gereklerine ve ölçülülük ilkesine uygun olmalıdır. Kuvvetler ayrılığı, yasama, yürütme ve yargı görevlerinin farklı organlarca yerine getirilmesini öngörür. Sorularda yetkiyi, organı ve hukuki sınırı birbirinden ayırın."
    }
  ],
  "kpss-gun-1": [
    {
      "heading": "Uluslararası kuruluşlar ve güncel bilgiyi doğrulama",
      "body": "Uluslararası kuruluşları amaç, faaliyet alanı, üyelik ve merkez bilgileriyle karşılaştırın. UNESCO eğitim, bilim ve kültür alanlarında çalışır; NATO kolektif savunma, Birleşmiş Milletler ise uluslararası barış ve iş birliği amaçları taşır. Güncel bilgi soruları zamanla değişebileceğinden yayımlanmadan önce resmî kurum kaynakları ve erişim tarihiyle doğrulanmalıdır. Tarihi hızla değişebilecek görev, üyelik ve etkinlik bilgilerini ezberlemek yerine kaynak kontrolü yapın."
    }
  ]
};
