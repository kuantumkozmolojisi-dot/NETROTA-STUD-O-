# Changelog

All notable releases and curated question/topic content updates are recorded here.

## Unreleased

- Add validated, versioned JSON backups with legacy import support.
- Preserve active exam answers and question position across reloads.
- Merge device and cloud progress without discarding local-only records.
- Add Playwright desktop and Android-device-emulation coverage.
- Add automated type, data-quality, build, concurrency-smoke and release checks.
- Add optional Sentry error monitoring.

## Release policy

- Keep `package.json` version and Git tag in sync (`vMAJOR.MINOR.PATCH`).
- Update this file and `src/data/contentVersion.ts` when curated content changes.
- Do not publish a content revision until question audits and CI pass.
