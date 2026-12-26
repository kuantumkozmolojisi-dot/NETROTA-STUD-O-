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
};
