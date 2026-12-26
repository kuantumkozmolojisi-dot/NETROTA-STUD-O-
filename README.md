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
- **Soru Kalitesi ve Görsel Okuryazarlık:**
  - Grafik, tablo, şematik harita ve izohips yorumlamalı yeni TYT/AYT soruları; görsel veriler soru içinde erişilebilir SVG/tablo olarak çizilir.
  - Çoklu kazanım, konu etiketi, ölçülen beceri, kaynak künyesi, doğrulama notu ve adım adım çözüm alanları.
  - Yanlış cevapta seçilen çeldiricinin olası kavram yanılgısına göre ipucu; ortak konu/kazanım taşıyan onaylı sorularla pekiştirme.
  - Aynı soru kökünü ve yüksek metin benzerliğini saptayan tekrar kontrolü; cevap seçenekleri ve bunlara bağlı açıklamalar birlikte karıştırılır.
  - Test setlerinde mevcut TYT soru havuzunun ders ağırlıkları ve ders içindeki konu atlası dağılımı kullanılır. AYT alanı (SAY/EA/SÖZ) henüz kullanıcıdan seçilmediği için karma AYT setleri mevcut dersler arasında eşit dağıtılır; alan bazlı resmi dağılım iddiası taşımaz.
  - Soru zorluğu, aynı soruya ait en az 20 puanlanabilir yeni oturum yanıtı toplandığında başarı oranından türetilen pilot bir etiketle güncellenir. Bu istatistiksel kalibrasyon/IRT çalışmasının yerine geçmez.
  - Yeni görsel sorular ve kullanıcı soruları editör kuyruğunda bekler; kaynak URL'si, kazanım ve en az iki çözüm adımı bulunmadan yayımlanamaz.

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



## Erişilebilirlik, doğrudan bağlantılar ve çevrimdışı kullanım

- Ana modüller doğrudan hash tabanlı adreslerle açılır: \`/#/panel\`, \`/#/konular\`, \`/#/ogrenme\`, \`/#/testler\`, \`/#/denemeler\`, \`/#/hatadefteri\`, \`/#/program\`, \`/#/kullanici\`, \`/#/sosyal\`. Tarayıcının geri/ileri geçmişi modül geçişlerini izler.
- Genel arama \`Ctrl+K\` / \`⌘K\` kısayolunu destekler; modül, konu, soru ve hazır testleri arar. İçerik türü, sınav türü, ders ve zorluk filtreleri birlikte kullanılabilir.
- Klavye odağı belirgindir; ana içeriğe atlama bağlantısı bulunur. Arama penceresi klavye odağını içinde tutar ve kapandığında odağı açan kontrole geri verir.
- PWA manifesti ve hizmet çalışanı bulunur. İlk çevrimiçi yüklemeden sonra uygulama kabuğu ve ziyaret edilen aynı kaynaklı dosyalar önbellekten açılabilir.
- Öğrenci verileri bu cihazdaki yerel depoda tutulmaya devam eder. Çevrimdışıyken modüller, soru havuzu ve yerel çalışma kayıtları kullanılabilir; Supabase giriş/eşitleme ve sosyal ağ istekleri bağlantı gerektirir.
