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
- TYT konu/ders ağırlıkları mevcut uygulama müfredatına göre kullanılmaktadır; uygulamada Felsefe ve Din Kültürü soru havuzu bulunmadığı için mevcut dersler arasında yeniden ölçeklenir. 2027 YKS kılavuzu yayımlandığında ağırlıklar yeniden doğrulanmalıdır.

## Kalite kapıları, testler ve izleme

Node.js 22.12+ ve npm 10+ kullanın:

```bash
npm install
npm run lint
npm test
npm run audit:questions
npm run build
npx playwright install chromium
npm run test:e2e
```

`npm run build` sırasıyla TypeScript denetimini, veri birleştirme/yedek testlerini, soru havuzu denetimini ve Vite üretim derlemesini çalıştırır. Playwright; masaüstü Chromium, Pixel 7 Android emülasyonu ve iki ek Android ekran profili üzerinde modül gezintisi, sınav yanıtı/konumunu yenileme sonrası geri yükleme ve yedek dışa/içe aktarma senaryolarını çalıştırır. Supabase uçtan uca hesabı için yalnızca test amacıyla açılmış ayrı bir hesapla `NETROTA_E2E_EMAIL` ve `NETROTA_E2E_PASSWORD` değişkenlerini tanımlayın.

**Cihaz emülasyonu fiziksel Android testi değildir.** Samsung, Xiaomi/Redmi ve farklı ekran boyutlarına sahip gerçek cihazlarda yapılacak manuel testler `docs/ANDROID_DEVICE_TESTS.md` dosyasında kayıt altına alınmalıdır. Mevcut yük testi altı eşzamanlı tarayıcı oturumunun statik Vite sunucusuna erişimini ölçen bir duman testidir; Supabase veritabanı veya eşzamanlı gerçek kullanıcı yük testi değildir.

### Hata izleme

`VITE_SENTRY_DSN` değişkenini hem GitHub Actions deposunun Actions secrets alanında hem de Vercel proje ortam değişkenlerinde tanımlayın. Değişken boş bırakılırsa Sentry başlatılmaz; uygulama çalışmaya devam eder. React 19 yakalanmamış, yakalanmış ve kurtarılabilir render hataları Sentry'ye gönderilir. Kullanıcı bilgisi toplamı kapalıdır; DSN herkese açık istemci anahtarıdır, hiçbir sunucu sırrını `VITE_*` değişkenine koymayın.

### Yayın ve içerik sürümleri

- GitHub Pages ve Vercel aynı Node 22 ortam hedefini ve `npm run build` kalite kapısını kullanır. Vercel SPA yol dönüşümü `vercel.json` içinde tanımlıdır.
- `package.json` sürümünü SemVer kurallarına göre artırın; aynı sürümü `vMAJOR.MINOR.PATCH` Git etiketiyle yayımlayın.
- Soru/konu içeriği değiştiğinde `src/data/contentVersion.ts` içindeki `CONTENT_REVISION` değerini ve `CHANGELOG.md` dosyasını güncelleyin. Soru kimliklerini sabit tutun.
- Yedek dosyaları biçim ve şema sürümü taşır. Önceki ham `AppState` JSON dosyaları da geriye dönük olarak içe aktarılabilir.

Güncel bilinen dal durumunu, içerik kontrol listesini ve sürüm sürecini `docs/CONTENT_RELEASES.md` üzerinden takip edin.
