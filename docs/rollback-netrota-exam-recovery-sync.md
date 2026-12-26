# Rollback plan — NetRota exam recovery and sync security

This migration is additive for application data: it does not delete or rewrite any existing netrota_studio_state.app_state payload. Before rollback, export netrota_studio_state_revisions and netrota_sync_conflicts if they contain recovery snapshots that must be retained.

Run only after the application has been rolled back to a version that no longer calls the new RPC or reads the new tables:

```sql
drop function if exists public.netrota_save_studio_state(bigint, jsonb, uuid, text, uuid);
drop function if exists private.netrota_save_studio_state(bigint, jsonb, uuid, text, uuid);
drop function if exists public.netrota_admin_set_user_role(uuid, text);
drop function if exists private.netrota_admin_set_user_role(uuid, text);
drop table if exists public.netrota_user_relationships;
drop table if exists public.netrota_sync_conflicts;
drop table if exists public.netrota_studio_state_revisions;
alter table public.netrota_studio_state
  drop column if exists version,
  drop column if exists last_change_id;
alter table public.profiles
  drop constraint if exists profiles_role_allowed_check;
-- Do not restore unrestricted UPDATE on profiles: it permits self-promotion.
```

The profile column-level UPDATE restriction is intentionally retained during rollback because reverting it would restore a privilege-escalation vulnerability.


The social write-column lockdown is intentionally retained: the client can only accept/decline a duel and friend request through the approved status columns; room creation, room start, scoring, and answer writes remain server RPC operations. Re-granting broad table writes is not part of the rollback.
