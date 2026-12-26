# NetRota cloud synchronization and recovery

## Source of truth

Signed-in state is stored in `public.netrota_studio_state`. The database's existing
`version` and `last_change_id` columns are the concurrency cursor. Every successful
write is recorded in `public.netrota_studio_state_revisions`; concurrent writes are
preserved in `public.netrota_sync_conflicts`.

The browser keeps the last acknowledged version per authenticated account in
`localStorage`. It is not a trust boundary: Postgres checks the expected version
inside the existing `netrota_save_studio_state` RPC and serializes writes per user.

## Write and conflict flow

1. Local edits are persisted to the account-scoped pending snapshot before the
   network request is attempted.
2. The client submits the snapshot with its last acknowledged version and a
   stable operation UUID.
3. A repeated operation UUID returns the previously saved revision rather than
   creating a second write.
4. If the expected version is stale, the database records both the incoming local
   state and current cloud state in `netrota_sync_conflicts`; it does not overwrite
   the cloud row.
5. The client merges local-only records with the current cloud state and retries
   against the returned version, passing the conflict UUID so the database marks
   that exact conflict resolved when the retry succeeds.
6. If retries are exhausted or the network fails, the local pending snapshot stays
   available for another attempt.

The current merge policy keeps records that exist on only one side. For keyed
records with the same identity, the cloud copy wins; progress totals use the
existing max-value rule. The complete local and cloud snapshots for a concurrent
write remain in the conflict archive, so a same-field choice is recoverable.

## History and restore

The account's latest 25 revisions are displayed in User Panel → Data Backup.
Restoring a revision does not rewrite or delete history: it submits the selected
snapshot as a new versioned save. The prior current version and all earlier
revisions remain available.

## Security

- State, conflict and revision rows remain account-scoped by existing RLS policies.
- Browser writes use the existing `SECURITY INVOKER` public wrapper for
  `netrota_save_studio_state`; its authenticated identity check and private
  server-side implementation remain authoritative.
- Read RPCs derive the owner from `auth.uid()`.
- No service-role or secret key is included in frontend code.

## Operational checks

After applying database migrations, verify that the existing state, conflict and
revision tables are present, the save/read/history RPCs are executable by
`authenticated`, and the state table is in the `supabase_realtime` publication.
Test first-write, duplicate operation, stale-version conflict, conflict resolution,
history listing and restore in a disposable test account. A transaction rollback
test can validate RPC behavior without retaining test rows.
