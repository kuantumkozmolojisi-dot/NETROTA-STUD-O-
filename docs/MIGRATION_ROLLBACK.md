# Migration geri alma ve kurtarma prosedürü

## Temel kural

Supabase migrationları üretim verisi üzerinde geri döndürülemez kabul edilir. Bu depo için doğrulanmış, otomatik bir `down` migrationı veya üretim veritabanına erişim bulunmadığından, bu belge hiçbir migrationın üretimde geri alındığını iddia etmez.

## Yayın öncesi

1. Migration dosyalarını ve uygulama commit SHA'sını aynı sürüm kaydında saklayın.
2. Üretim veritabanı için Supabase PITR/backup durumunu ve son başarılı geri yükleme denemesini doğrulayın.
3. Önce staging projesinde migrationları uygulayın; şema, RLS, RPC izinleri ve eski yedek aktarımını doğrulayın.
4. Migration sonrası sorgu/uygulama doğrulaması başarısızsa üretime geçişi durdurun.
5. Uygulama sürümünün eski ve yeni şema ile birlikte çalışabildiğini doğrulamadan migration yayınlamayın.

## Hata sonrası

1. Yeni yazma trafiğini durdurun veya bakım moduna alın.
2. Hatanın uygulama kodundan mı şemadan mı kaynaklandığını belirleyin.
3. Yalnızca kod kaynaklı uyumsuzlukta, veritabanı şemasını değiştirmeden önceki uyumlu uygulama sürümüne dönün.
4. Veri/şema bozulmasında Supabase PITR veya doğrulanmış yedekten ayrı bir kurtarma projesine geri yükleyin.
5. Geri yüklenen veriyi hesap izolasyonu, kayıt sayısı, en son eşitleme sürümü ve yedek geçmişi bakımından doğrulayın.
6. Kurtarma onayı olmadan kurtarma veritabanını üretime yönlendirmeyin; olay kaydı ve etkilenen sürümleri belgeleyin.

## Bulut eşitleme migrationı için özel notlar

- `netrota_sync_documents`, `netrota_sync_history` ve `netrota_sync_conflicts` tablolarını sırf uygulama sürümünü geri almak için silmeyin.
- Geçmiş kayıtları ve idempotency kayıtları tekrar denemeleri güvenli kılar; manuel silme veri kaybı veya yinelenen işlem riski doğurur.
- RPC/uygulama kodu uyumsuzsa önce uyumlu kod sürümüne dönün. Şema değişikliği gerekiyorsa, ayrı ve ileriye dönük, veriyi koruyan bir düzeltme migrationı hazırlayın.
- Kullanıcı verisi üzerinde `DROP TABLE`, `TRUNCATE` veya toplu `DELETE` çalıştırmayın.

## Kanıt

Her yayın için migration listesi, commit SHA, staging doğrulaması, backup/PITR doğrulama zamanı, rollback kararı ve kurtarma test sonucu kaydedilmelidir. Fiziksel Android cihaz testleri `docs/ANDROID_DEVICE_TESTS.md` içinde ayrıca işaretlenmelidir.
