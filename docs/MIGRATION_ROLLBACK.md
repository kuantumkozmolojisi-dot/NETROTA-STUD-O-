# Migration geri alma ve kurtarma prosedürü

## Temel kural

Supabase migrationları üretim verisi üzerinde geri döndürülemez kabul edilir. Depoda doğrulanmış bir otomatik `down` migrationı veya üretim veritabanına erişim bulunmadığından bu belge, herhangi bir migrationın üretimde geri alındığını iddia etmez.

## Yayın öncesi kontroller

1. Migration dosyalarını ve uygulama commit SHA'sını aynı sürüm kaydında saklayın.
2. Üretim veritabanı için Supabase PITR/backup durumunu ve son başarılı geri yükleme denemesini doğrulayın.
3. Önce staging projesinde migrationları uygulayın; şema, RLS, RPC izinleri, eski yedek aktarımı ve gerçek kullanıcı senaryolarını kontrol edin.
4. Migration sonrası doğrulama başarısızsa üretime geçişi durdurun.
5. Eski ve yeni uygulama sürümlerinin birlikte çalışabildiğini doğrulamadan migration yayınlamayın.

## Hata sonrası

1. Yeni yazma trafiğini durdurun veya bakım moduna alın.
2. Hatanın uygulama kodundan mı şemadan mı kaynaklandığını belirleyin.
3. Yalnızca kod kaynaklı uyumsuzlukta, şemayı değiştirmeden önceki uyumlu uygulama sürümüne dönün.
4. Veri/şema bozulmasında Supabase PITR veya doğrulanmış yedekten ayrı bir kurtarma projesine geri yükleyin.
5. Geri yüklenen veriyi hesap izolasyonu, kayıt sayısı, son eşitleme sürümü ve geçmiş kayıtları bakımından doğrulayın.
6. Kurtarma onayı olmadan kurtarma veritabanını üretime yönlendirmeyin; olay kaydı ve etkilenen sürümleri belgeleyin.

## Bulut eşitleme migrationı için özel notlar

- Bu migration mevcut `netrota_studio_state.version/last_change_id` ve `netrota_sync_conflicts` şemasını kullanır; paralel ikinci bir belge deposu oluşturmayın.
- `netrota_sync_history` geçmiş kayıtlarını sırf uygulama sürümünü geri almak için silmeyin.
- Özel yazma fonksiyonu ve public RPC sarmalayıcılarının izinlerini elle genişletmeyin.
- `DROP TABLE`, `TRUNCATE` veya toplu `DELETE` ile hızlı geri alma yapmayın.
- Şema düzeltmesi gerekiyorsa ayrı, ileriye dönük ve veriyi koruyan bir migration hazırlayın.

## Kanıt

Her yayın için migration listesi, commit SHA, staging doğrulaması, backup/PITR doğrulama zamanı, rollback kararı ve kurtarma testi sonucu kaydedilmelidir. Fiziksel Android cihaz testleri `docs/ANDROID_DEVICE_TESTS.md` içinde ayrıca işaretlenmelidir.
