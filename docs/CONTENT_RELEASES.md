# Content and release management

## Content changes

1. Keep question and topic records in `src/data/`; do not edit production content directly in a deployed environment.
2. Preserve stable question IDs so completed-test history and the error notebook continue to resolve.
3. Add or revise source, explanation, difficulty, topic and verification metadata together with each question.
4. Run `npm run audit:questions`, `npm test` and the Playwright suite before merging.
5. Update `CONTENT_REVISION` in `src/data/contentVersion.ts` and add a dated entry to `CHANGELOG.md`.

## Application releases

1. Bump `package.json` version using semantic versioning.
2. Push a matching tag such as `v1.2.3`.
3. The release workflow rejects tags that do not match the package version, runs quality gates and creates GitHub release notes.
4. Use the previous Git tag to identify the exact source/content revision to roll back.

## Deployment standard

GitHub Pages and Vercel both run `npm run build` on Node 22. GitHub Pages uses the Pages artifact workflow; Vercel uses the checked-in `vercel.json`. Configure the same public Vite environment variables in both hosts. Never place Supabase service-role credentials or other server secrets in Vite variables.
