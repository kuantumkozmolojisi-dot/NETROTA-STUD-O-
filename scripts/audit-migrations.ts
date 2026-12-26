import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const directory = 'supabase/migrations';
const names = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
assert.ok(names.length > 0, 'Migration dizini boş olamaz.');

const timestamps = names.map((name) => name.match(/^(\\d{14})_/)?.[1] ?? null);
assert.ok(timestamps.every(Boolean), 'Her migration dosyası 14 haneli zaman damgasıyla başlamalı.');
assert.equal(new Set(timestamps).size, timestamps.length, 'Migration zaman damgaları benzersiz olmalı.');
assert.deepEqual(timestamps, [...timestamps].sort(), 'Migration dosyaları kronolojik sıralanmalı.');

for (const name of names) {
  const sql = await readFile(join(directory, name), 'utf8');
  assert.ok(!/\\bDROP\\s+TABLE\\b/i.test(sql), `${name}: veri tablosunu düşüren migration yasak.`);
  assert.ok(!/\\bTRUNCATE\\b/i.test(sql), `${name}: toplu veri silen TRUNCATE yasak.`);
}

const syncName = names.find((name) => name.includes('cloud_sync_protocol'));
assert.ok(syncName, 'Sürüm kontrollü bulut eşitleme migrationı bulunamadı.');
const sync = await readFile(join(directory, syncName), 'utf8');
const required = [
  [/create table if not exists public\\.netrota_sync_documents/i, 'eşitleme belge tablosu'],
  [/create table if not exists public\\.netrota_sync_history/i, 'değiştirilemez geçmiş tablosu'],
  [/create table if not exists public\\.netrota_sync_conflicts/i, 'çakışma kayıt tablosu'],
  [/alter table public\\.netrota_sync_documents enable row level security/i, 'belge tablosu RLS'],
  [/alter table public\\.netrota_sync_history enable row level security/i, 'geçmiş tablosu RLS'],
  [/alter table public\\.netrota_sync_conflicts enable row level security/i, 'çakışma tablosu RLS'],
  [/auth\\.uid\\(\\)/i, 'oturum kullanıcısı doğrulaması'],
  [/security definer/i, 'kontrollü RPC yetkisi'],
  [/set search_path = public, pg_temp/i, 'sabit RPC search_path'],
  [/pg_advisory_xact_lock/i, 'hesap bazlı eşzamanlı yazma kilidi'],
  [/unique\\s*\\(user_id, operation_id\\)/i, 'idempotency benzersizliği'],
  [/unique\\s*\\(user_id, version\\)/i, 'sürüm benzersizliği'],
  [/status.*conflict|conflict.*status/is, 'çakışma yanıtı'],
  [/revoke all on function public\\.netrota_sync_apply/i, 'anon/public RPC erişim iptali'],
  [/grant execute on function public\\.netrota_sync_apply[^;]*to authenticated/i, 'RPC yalnızca oturum açmış kullanıcıya açılır'],
  [/on delete cascade/i, 'hesap silinince ilişkili eşitleme verisi temizliği'],
];
for (const [pattern, label] of required) {
  assert.match(sync, pattern, `Bulut eşitleme migrationında ${label} denetimi başarısız.`);
}
assert.match(sync, /create policy[^;]+using\\s*\\(\\s*user_id\\s*=\\s*\\(select auth\\.uid\\(\\)\\)\\s*\\)/is,
  'Sahiplik politikası hesap izolasyonunu doğrulamalı.');
assert.match(sync, /insert into public\\.netrota_sync_documents[\\s\\S]+netrota_studio_state/i,
  'Eski bulut yedekleri yeni sürüm tablosuna aktarılmalı.');

console.log(`Migration denetimi başarılı: ${names.length} dosya sıralama/yıkıcı işlem açısından, bulut eşitleme migrationı RLS, sahiplik, RPC, idempotency ve kurtarma açısından kontrol edildi.`);
