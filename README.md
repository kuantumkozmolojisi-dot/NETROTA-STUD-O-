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


## Erişilebilirlik, doğrudan bağlantılar ve çevrimdışı kullanım

- Ana modüller doğrudan hash tabanlı adreslerle açılır: \`/#/panel\`, \`/#/konular\`, \`/#/ogrenme\`, \`/#/testler\`, \`/#/denemeler\`, \`/#/hatadefteri\`, \`/#/program\`, \`/#/kullanici\`. Tarayıcının geri/ileri geçmişi modül geçişlerini izler.
- Genel arama \`Ctrl+K\` / \`⌘K\` kısayolunu destekler; modül, konu, soru ve hazır testleri arar. Sonuçlar içerik türü ve sınav türüne göre filtrelenebilir.
- Klavye odağı belirgindir, ana içeriğe atlama bağlantısı bulunur ve azaltılmış hareket tercihi dikkate alınır.
- PWA manifesti ve hizmet çalışanı bulunur. İlk çevrimiçi yüklemeden sonra uygulama kabuğu ve ziyaret edilen aynı kaynaklı dosyalar önbellekten açılabilir.
- Öğrenci verileri bu cihazdaki yerel depoda tutulmaya devam eder. Çevrimdışıyken modüller, soru havuzu ve yerel çalışma kayıtları kullanılabilir; Supabase giriş/eşitleme işlemleri bağlantı gerektirir.
