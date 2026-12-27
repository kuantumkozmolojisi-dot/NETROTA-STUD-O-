# NetRota Studio

**YKS (TYT / AYT), LGS ve KPSS** öğrencileri, velileri ve koçları için geliştirilmiş; **büyük N NetRota damgalı** test motoru, konu atlası, deneme analizi, hata defteri, haftalık program ve kullanıcı yönetim paneline sahip kapsamlı sınav hazırlık platformu.

## Özellikler

- **Öğrenci Paneli:** Sınava kalan gün sayacı, günlük soru hedefi, konu ilerleme oranı, çalışma serisi, haftalık soru grafiği ve deneme net trendi.
- **Konu Atlası:** YKS-TYT, YKS-AYT, LGS ve KPSS konuları; durum takibi, kazanım özetleri, formüller, kişisel notlar ve derse özel hızlı test başlatma.
- **Test Merkezi & Büyük N Damgalı Sınav Motoru:**
  - Tüm test kağıtlarında, sonuç belgelerinde ve PDF/yazdırılabilir kitapçıklarda özelleştirilebilir **Büyük N — NETROTA** damgası (Mühür + Desen, Merkezi Büyük N, Köşe Damga, Yoğunluk ayarı).
  - Sınav Modu (sayaçlı) ve Alıştırma Modu (anında açıklamalı).
  - Klavye kısayolları (`A–E`, `←/→`, `F` işaretleme) ve optik soru listesi.
  - Otomatik net hesabı (`YKS/KPSS: 4Y = 1D`, `LGS: 3Y = 1D`).
- **Deneme Analizi:** Ders bazlı doğru/yanlış girişi, otomatik net hesaplama, tarihsel gelişim grafiği, ders ortalamaları ve CSV dışa aktarma.
- **Hata Defteri:** Yanlış/boş bırakılan soruların otomatik kaydı, etkileşimli tekrar çözümü ve kişisel hata notları.
- **Haftalık Program & Pomodoro:** Günlük çalışma blokları planlayıcı ve sesli uyarı destekli odak zamanlayıcı.
- **Kullanıcı Paneli:** Profil ve rol görünümü (`Öğrenci / Veli / Koç`), açık/koyu tema, canlı damga önizleme, özel soru ekleme, JSON yedekleme/geri yükleme ve yazdırılabilir gelişim raporu.
- **Yapay Zekâ Koçu (Supabase Edge Function + Gemini):**
  - Serbest metinle soru açıklama; adım adım çözüm, kavram özeti ve yaygın hata analizi.
  - JPG/PNG/WEBP fotoğraflarından soru ve görsel/tablo tanıma; okunamayan kısımları belirsiz olarak işaretleme ve ikinci AI tutarlılık incelemesi.
  - Deneme ve yanlış defteri verilerine göre zayıf konu önceliklendirmesi; haftalık planın mevcut programa aktarılması.
  - Konu anlatımı, örnekler ve kısa öz değerlendirme soruları.
  - Yeni soru üretiminde seçenek, cevap indeksi, açıklama adımı, kazanım ve tekrar kontrolleri; ikinci AI eleştirisi.
  - AI soruları yayımlanmaz; taslak olarak editör kuyruğuna eklenir ve eğitmenin bağımsız kontrol onayını gerektirir.
  - AI istekleri yalnızca Supabase Auth oturumuyla yapılır. Sağlayıcı anahtarı istemci paketine konulmaz.

- **Soru Kalitesi ve Görsel Okuryazarlık:**
  - Grafik, tablo, şematik harita ve izohips yorumlamalı yeni TYT/AYT soruları; görsel veriler soru içinde erişilebilir SVG/tablo olarak çizilir.
  - Çoklu kazanım, konu etiketi, ölçülen beceri, kaynak künyesi, doğrulama notu ve adım adım çözüm alanları.
  - Yanlış cevapta seçilen çeldiricinin olası kavram yanılgısına göre ipucu; ortak konu/kazanım taşıyan onaylı sorularla pekiştirme.
  - Aynı soru kökünü ve yüksek metin benzerliğini saptayan tekrar kontrolü; cevap seçenekleri ve bunlara bağlı açıklamalar birlikte karıştırılır.
  - Test setlerinde mevcut TYT soru havuzunun ders ağırlıkları ve ders içindeki konu atlası dağılımı kullanılır. AYT alanı (SAY/EA/SÖZ) henüz kullanıcıdan seçilmediği için karma AYT setleri mevcut dersler arasında eşit dağıtılır; alan bazlı resmi dağılım iddiası taşımaz.
  - Soru zorluğu, aynı soruya ait en az 20 puanlanabilir yeni oturum yanıtı toplandığında başarı oranından türetilen pilot bir etiketle güncellenir. Bu istatistiksel kalibrasyon/IRT çalışmasının yerine geçmez.
  - Yeni görsel sorular ve kullanıcı soruları editör kuyruğunda bekler; kaynak URL'si, kazanım ve en az iki çözüm adımı bulunmadan yayımlanamaz.

## Genişletilmiş soru havuzu ve deneme simülasyonları

- 73 özgün soru TYT, AYT, LGS ve KPSS havuzlarına eklendi; mevcut 50 temel soruya ve görsel soru havuzuna ek olarak uygulamanın toplam veri seti büyütüldü.
- 27.12.2026 tarihinde 50 yeni özgün TYT sorusu daha eklendi: 10 Türkçe, 10 Matematik, 5 Fizik, 5 Kimya, 5 Biyoloji, 4 Tarih, 4 Coğrafya, 3 Felsefe ve 4 Din Kültürü. Her soru için ayrı beklenen cevap kaydı, çözüm adımları, konu/kazanım eşleştirmesi ve kaynak bağlantısı eklendi. Soruların tamamı içerik yazarı tarafından kontrol edildi; dış öğretmen/alan uzmanı onayı tamamlanana kadar `pending` durumunda tutulur.
- TYT Matematik/Fen/Sosyal; AYT Matematik/Fen/Sosyal-1/Sosyal-2; LGS ve KPSS dersleri için 7 ders kimliği ve 32 ayrıntılı konu kaydı eklendi.
- Özel test oluşturucu sınav, ders, konu, zorluk ve soru sayısı filtrelerini birlikte uygular. Soru sayısı seçilen filtredeki onaylı havuza göre sınırlandırılır.
- Tam deneme şablonları: TYT 120 soru / 165 dk; AYT 160 soru / 180 dk; LGS sözel 50 soru / 75 dk ve sayısal 40 soru / 80 dk; KPSS Genel Yetenek–Genel Kültür 120 soru / 130 dk.
- KPSS şablonundaki alt ders soru sayıları çalışma dağılımıdır; ÖSYM'nin sabit alt ders kotası olarak sunulmaz. AYT 160 soruluk birleşik kitapçık şablonudur; adayın alanına göre çözmesi gereken testler değişebilir.
- Tam deneme yalnızca her bölümün soru kotası onaylı ve özgün sorularla karşılandığında başlatılır. Havuz henüz yeterli değilse uygulama mevcut sorularla süre oranı ölçeklenmiş **kısmi havuz denemesi** sunar ve bunu tam sınav gibi göstermez.
- Soru denetimi kimlik, konu/ders/sınav eşleşmesi, seçenek sayısı, tekrar eden kök, cevap indeksi, görsel veri yapısı, seçilmiş bağımsız hesap kontrolleri ve deneme toplamlarını tarar.

**Doğrulama sınırı:** Eklenen sorular özgün çalışma materyalidir; resmî ÖSYM/MEB sorusu değildir. Otomatik denetim içerik doğruluğunun tamamını kanıtlamaz. Yayına alınan soru bankası düzenli öğretmen/alan uzmanı incelemesiyle güncellenmelidir. Tam deneme kartlarındaki bölüm bazlı havuz sayıları, eksik soru kotasını açıkça gösterir.

## Yapay zekâ özelliklerini etkinleştirme

Yapay zekâ servisi supabase/functions/netrota-ai/index.ts içinde bulunur ve Supabase projesine dağıtılmıştır. Çalışması için:

1. Supabase Dashboard'da Project Settings → Edge Functions → Secrets bölümüne GEMINI_API_KEY ekleyin. Bu anahtarı Git deposuna, .env dosyasına veya VITE_ değişkenine yazmayın.
2. İsteğe bağlı olarak GEMINI_MODEL değişkenini tanımlayın; varsayılan model gemini-3.8-flash değeridir.
3. Değişikliklerden sonra supabase functions deploy netrota-ai komutuyla fonksiyonu dağıtın.
4. Öğrenciler NetRota hesabıyla giriş yapmalıdır. Edge Function JWT doğrulamasını açık tutar.
5. Üretilen sorular yalnızca editör kuyruğuna kaydedilir. Koç/eğitmen cevap anahtarını, çözümü, kazanımı ve özgünlüğü bağımsız kontrol etmeden öğrenci testlerine yayımlanamaz.

**Doğrulama sınırı:** İkinci AI kontrolü aynı sağlayıcının ikinci değerlendirmesidir; matematiksel/akademik bağımsız hakemlik veya resmî cevap anahtarı değildir. Öğretmen onayı ve güvenilir kaynak kontrolü gereklidir. Kalıcı günlük kota ve ayrıntılı kullanım muhasebesi bu sürümde yer almaz; dakika bazlı istek sınırı Edge Function örneği belleğinde tutulur.

## GitHub Pages ile Yayınlama

Bu proje `vite.config.ts` içinde `base: './'` ayarı ve `.github/workflows/deploy.yml` iş akışı ile **GitHub Pages** yayınına hazırdır:

1. Depoyu GitHub'a gönderin (`main` dalına push).
2. GitHub deponuzda **Settings → Pages → Source** bölümünden **GitHub Actions** seçeneğini aktif edin.
3. İş akışı tamamlandığında siteniz otomatik olarak yayınlanır.

## Yerel Çalıştırma

```bash
npm install
npm run dev
npm run build
```

## Supabase Bulut Yedekleme

NetRota Studio, mevcut **NETROTA** Supabase projesine bağlanacak şekilde yapılandırılmıştır. İstemci yalnızca publishable key kullanır; `service_role` anahtarı tarayıcıya eklenmez.

- Giriş yapmadan kullanım: veriler tarayıcının yerel depolamasında kalır.
- E-posta/parola ile giriş yapıldığında: uygulama durumu `public.netrota_studio_state` tablosuna eşitlenir.
- Tablo RLS ile korunur; her kullanıcı yalnızca kendi `user_id` kaydını okuyabilir ve değiştirebilir.
- Başka bir Supabase projesi kullanmak için `VITE_SUPABASE_URL` ve `VITE_SUPABASE_PUBLISHABLE_KEY` ortam değişkenlerini tanımlayın.

Supabase Authentication ayarlarında uygulamanın yayın adresini Redirect URLs listesine ekleyin. E-posta doğrulama davranışı Supabase Auth ayarlarınıza bağlıdır.

## Soru kalite sistemi için doğrulama notları

- Bu sürümde eklenen 7 özgün görsel soru editör onayı bekler; otomatik olarak öğrenci testlerine eklenmez. Sayısal örnek veriler öğretim amacıyla kurgulanmıştır ve resmi ÖSYM sorusu değildir.
- Önceden bulunan 50 sorunun özgün kaynak künyesi depoda bulunmadığından bu kayıtlar "kaynak künyesi eksik / bağımsız doğrulama bekliyor" olarak işaretlenir. Mevcut kullanımı kesmemek için eski soru havuzunda tutulurlar; kaynak ve cevap kontrolü tamamlanmış kabul edilmemelidir.
- Editör kuyruğu şu anda uygulama içi `Koç / Eğitmen` görünümünü kullanır. Rol seçimi istemci profilinden yapıldığı için bu, sunucu tarafında güvenli bir editör yetkilendirme sistemi değildir. Çok kullanıcılı yayına geçmeden önce Supabase RLS politikaları ve sunucu tarafı rol doğrulamasıyla korunmalıdır.
- Zorluk kalibrasyonu yeni oturumlarda kaydedilen soru bazlı cevap anahtarıyla çalışır. Eski test kayıtlarında bu bilgi bulunmadığından o kayıtlar madde bazında başarı hesabına katılmaz.
- TYT, AYT, LGS ve KPSS için ayrı soru havuzları ve sınav şablonları eklenmiştir. Tam denemeler yalnızca bölüm kotası dolduğunda açılır; kısmi denemeler açıkça etiketlenir. 2027 ÖSYM/MEB kılavuzları yayımlandığında dağılımlar yeniden doğrulanmalıdır.



## Akademik yayın kapısı ve veri bütünlüğü

- Öğrenciye sunulacak bir soru için editör onayı tek başına yeterli değildir. Soru; `independently-verified` doğrulama statüsü, doğrulayıcı kaydı, geçerli kaynak URL'si, geçerli cevap anahtarı ve yapısal bütünlük kontrollerinin tamamını karşılamalıdır.
- Kaynak/cevap doğrulaması bulunmayan eski sorular korunur ancak test, deneme, pekiştirme ve yapay zekâ koçu soru seçimi havuzlarına alınmaz.
- JSON yedekleri içe alınırken soru şeması, seçenekler, cevap indeksi, konu/ders/sınav eşleşmesi ve kimlik benzersizliği doğrulanır. İçe aktarılan özel soruların onay/doğrulama bayrakları güvenlik nedeniyle sıfırlanır ve yeniden editör incelemesine alınır.
- JSON dışa aktarma öncesinde de yedek bütünlüğü ve yerleşik soru kimlikleriyle çakışma kontrol edilir.
- `npm run build`, soru şema denetimini ve yedek geçişi regresyon kontrollerini çalıştırır. GitHub Actions aynı kontrolleri her push/PR'da ve günlük zamanlanmış çalışmada yürütür.
- 26.12.2026 tarihli başlangıç denetiminde 130 soru (50 temel, 7 görsel/yorum, 73 ilave) yapısal kontrolden geçti. 27.12.2026 tarihinde eklenen 50 özgün TYT sorusuyla toplam havuz 180 kayda çıktı. Yeni 50 soru içerik yazarı tarafından tek tek kontrol edilmiştir; bağımsız akademik yayın koşullarını karşıladığı iddia edilmez ve uzman onayı tamamlanana kadar öğrenci testlerinde gösterilmez. Bu nedenle 130 soru da kaynak ve bağımsız uzman kontrolü tamamlanana kadar öğrenci havuzundan çıkarılmıştır. Bu durum içerik hatası kanıtı değil, doğrulama kanıtı eksikliğidir.


### 27.12.2026 – 50 özgün TYT sorusu

- Yeni içerik: `src/data/original-questions.ts`.
- Uygulamanın ana soru havuzuna eklendi; her kayıt TYT, ders ve mevcut konu atlasındaki konu kimliğiyle eşleştirildi.
- Her soruda beş farklı seçenek, tek cevap, açıklama, çözüm adımı, kazanım etiketi ve kaynak kaydı bulunur.
- `scripts/audit-questions.ts` içinde 50 sorunun her biri ayrı ayrı, bağımsız beklenen cevap metniyle karşılaştırılır; kimlik, şema, konu uyumu, tekrar, çözüm adımı, kaynak ve yayın kapısı kontrollerinden geçirilir.
- Tüm yeni sorular `author-checked` ve `pending` olarak kaydedilmiştir. Bu, içerik yazarı kontrolünü belirtir; bağımsız öğretmen/alan uzmanı onayı değildir.
