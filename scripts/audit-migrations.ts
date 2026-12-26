import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const directory = 'supabase/migrations';
const names = (await readdir(directory)).filter((name) => name.endsWith('.sql')).sort();
assert.ok(names.length > 0, 'Migration dizini boş olamaz.');

const timestamps = names.map((name) => name.match(/^(\d{14})_/)?.[1] ?? null);
assert.ok(timestamps.every(Boolean), 'Her migration dosyası 14 haneli zaman damgasıyla başlamalı.');
assert.equal(new Set(timestamps).size, timestamps.length, 'Migration zaman damgaları benzersiz olmalı.');
assert.deepEqual(timestamps, [...timestamps].sort(), 'Migration dosyaları kronolojik sıralanmalı.');

const migrations = await Promise.all(names.map((name) => readFile(join(directory, name), 'utf8')));
const allSql = migrations.join('\n');
for (let index = 0; index < names.length; index += 1) {
  const name = names[index];
  const sql = migrations[index];
  assert.ok(!/\bTRUNCATE\b/i.test(sql), name + ': toplu veri silen TRUNCATE yasak.');

  // Dollar-quoted PL/pgSQL bodies must use balanced $ or $tag$ delimiters.
  const dollarTags = [...sql.matchAll(/\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/g)].map((match) => match[0]);
  for (const tag of new Set(dollarTags)) {
    assert.equal(dollarTags.filter((item) => item === tag).length % 2, 0,
      name + ': eşleşmeyen PostgreSQL dollar-quote sınırlayıcısı ' + tag + '.');
  }
  assert.doesNotMatch(sql, /\bdo\s+\$(?!\$)/i, name + ': PL/pgSQL DO bloğunda hatalı tek dolar sınırlayıcısı.');
  assert.doesNotMatch(sql, /\bend\s+\$(?!\$)\s*;/i, name + ': PL/pgSQL bloğu hatalı dolar sınırlayıcısıyla kapatılmış.');

  const droppedTables = [...sql.matchAll(/\bdrop\s+table(?:\s+if\s+exists)?\s+public\.([a-z0-9_]+)/gi)].map((m) => m[1]);
  if (droppedTables.length) {
    assert.equal(name, '20261226211059_netrota_sync_reuse_existing_revisions.sql',
      name + ': yalnızca doğrulanmış geçmiş birleştirme migrationı tablo kaldırabilir.');
    assert.deepEqual(droppedTables, ['netrota_sync_history'],
      'Yalnızca geçici eşitleme geçmişi tablosu kaldırılabilir.');
    const copyIndex = sql.toLowerCase().indexOf('insert into public.netrota_studio_state_revisions');
    const sourceIndex = sql.toLowerCase().indexOf('from public.netrota_sync_history', copyIndex);
    const dropIndex = sql.toLowerCase().indexOf('drop table public.netrota_sync_history');
    assert.ok(copyIndex >= 0 && sourceIndex > copyIndex && dropIndex > sourceIndex,
      'Geçici geçmiş tablosu kaldırılmadan önce kanonik revizyon tablosuna aktarılmalı.');
    assert.match(sql, /on conflict do nothing/i, 'Geçmiş birleştirme işlemi yinelenmeye dayanıklı olmalı.');
  }
}

// Every table introduced by these migrations must opt into RLS.
const createdTables = [...new Set([...allSql.matchAll(/create table(?: if not exists)? public\.([a-z0-9_]+)/gi)].map((m) => m[1]))];
const rlsTables = new Set([...allSql.matchAll(/alter table public\.([a-z0-9_]+) enable row level security/gi)].map((m) => m[1]));
for (const table of createdTables) {
  assert.ok(rlsTables.has(table), table + ': RLS etkinleştirilmemiş.');
}

const syncName = names.find((name) => name.includes('cloud_sync_protocol'));
assert.ok(syncName, 'Bulut eşitleme migrationı bulunamadı.');
const sync = migrations[names.indexOf(syncName)];
const required: Array<[RegExp, string]> = [
  [/create table if not exists public\.netrota_sync_history/i, 'sürüm geçmişi tablosu'],
  [/alter table public\.netrota_sync_history enable row level security/i, 'geçmiş tablosu RLS'],
  [/create policy netrota_sync_history_owner_read[\s\S]*?user_id = \(select auth\.uid\(\)\)/i, 'sahiplik tabanlı geçmiş politikası'],
  [/revoke all on public\.netrota_sync_history from anon, authenticated/i, 'doğrudan tablo yazma izninin kaldırılması'],
  [/grant select on public\.netrota_sync_history to authenticated/i, 'yalnızca oturum sahibine geçmiş okuma izni'],
  [/private\.netrota_sync_apply_internal/i, 'özel şema yazma fonksiyonu'],
  [/security definer/i, 'kontrollü yetkili yazma fonksiyonu'],
  [/set search_path = public, pg_temp/i, 'sabit fonksiyon search_path'],
  [/auth\.uid\(\)/i, 'oturum kullanıcısı doğrulaması'],
  [/pg_advisory_xact_lock/i, 'hesap bazlı eşzamanlı yazma kilidi'],
  [/for update/i, 'satır seviyesinde eşzamanlılık kilidi'],
  [/unique\s*\(user_id, change_id\)/i, 'idempotency benzersizliği'],
  [/unique\s*\(user_id, version\)/i, 'sürüm benzersizliği'],
  [/status.*conflict|conflict.*status/is, 'çakışma yanıtı'],
  [/public\.netrota_sync_apply[\s\S]*?security invoker/i, 'güvenli public RPC sarmalayıcısı'],
  [/public\.netrota_sync_get\(\)[\s\S]*?security invoker/i, 'oturum kapsamlı güncel durum okuma RPCsi'],
  [/public\.netrota_sync_get_version[\s\S]*?security invoker/i, 'oturum kapsamlı geçmiş sürüm okuma RPCsi'],
  [/public\.netrota_sync_history\(\)[\s\S]*?security invoker/i, 'oturum kapsamlı geçmiş listesi RPCsi'],
  [/revoke all on function public\.netrota_sync_apply/i, 'anon/public yazma RPC erişim iptali'],
  [/grant execute on function public\.netrota_sync_apply[^;]*to authenticated/i, 'yazma RPC erişiminin authenticated ile sınırlandırılması'],
  [/insert into public\.netrota_sync_history[\s\S]*?from public\.netrota_studio_state/i, 'eski bulut yedeklerinden geçmiş aktarımı'],
  [/on conflict do nothing/i, 'migration yeniden çalıştırıldığında yinelenen geçmiş kaydının önlenmesi'],
];
for (const [pattern, label] of required) {
  assert.match(sync, pattern, 'Bulut eşitleme migrationında ' + label + ' denetimi başarısız.');
}
assert.match(sync, /insert into public\.netrota_sync_conflicts/i, 'Çakışmalar kalıcı olarak arşivlenmeli.');
assert.match(sync, /update public\.netrota_sync_conflicts[\s\S]*?resolved_at = now\(\)/i, 'Başarılı uzlaşma çakışma kaydını çözülmüş olarak işaretlemeli.');
assert.match(sync, /grant usage on schema private to authenticated/i, 'Özel RPC şeması için gerekli minimum kullanım izni tanımlanmalı.');

const consolidationName = names.find((name) => name.includes('sync_reuse_existing_revisions'));
assert.ok(consolidationName, 'Kanonik revizyon geçmişine geçiş migrationı bulunamadı.');
const consolidation = migrations[names.indexOf(consolidationName)];
assert.match(consolidation, /insert into public\.netrota_studio_state_revisions[\s\S]*?from public\.netrota_sync_history[\s\S]*?drop table public\.netrota_sync_history/i,
  'Geçici geçmiş kaldırılmadan önce kanonik revizyon geçmişine aktarılmalı.');
assert.match(consolidation, /do \$\$[\s\S]*end \$\$;/i,
  'Geçmiş birleştirme PL/pgSQL bloğunun dollar-quote sınırlayıcıları dengeli olmalı.');
assert.match(consolidation, /drop function if exists public\.netrota_sync_apply/i,
  'Kullanılmayan geçici yazma RPCsi kaldırılmalı.');

console.log('Migration denetimi başarılı: ' + names.length + ' dosya kronoloji/sözdizimi/yıkıcı DDL açısından; ' + createdTables.length + ' tablo RLS açısından; eşitleme ve kanonik geçmiş geçişi güvenlik/veri koruma açısından kontrol edildi.');
