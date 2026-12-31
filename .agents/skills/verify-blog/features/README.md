# Blog verification map

Maintained source for verifying user-facing behavior of Armin's Next.js 16 static MDX blog. Read this index before driving the app, then open the matching feature file.

## Baseline preconditions

- Launch the app with `BLOG_CONTENT_DIR="tests/fixtures/content"`, `NEXT_DIST_DIR=".next-verify-$RUN_ID"`, and `SITE_URL="$VERIFY_BASE_URL"` (see `SKILL.md` `Launch`).
- Fixture dataset provides 3 published posts (`beta` 2026-03-05 life, `gamma` 2026-02-01 dev, `alpha` 2026-01-10 dev) and 1 draft (`secret`).
- Run `.agents/skills/verify-blog/scripts/doctor.sh "$VERIFY_BASE_URL" "$VERIFY_STATE/server.pid"` before driving.
- Never drive an instance that was not started by this verification run.

## Driving conventions

- HTTP/static checks use `curl` against `$VERIFY_BASE_URL` and require no Chromium system libraries.
- Browser interaction checks use Playwright (`pnpm test -- <spec>`) which manages its own build on port `3100` (`.next-test`).
- Visual snapshot diffs (`tests/visual.spec.ts`) run in CI only (Ubuntu 24.04 vs CI Ubuntu 26.04 font rendering).
- Prefer ARIA roles, accessible names, headings, and route paths over CSS classes or DOM positions.
- Keep proof artifacts in `$VERIFY_EVIDENCE`; cleanup never deletes `$VERIFY_EVIDENCE`.

## Proof and skip reporting

- Record the exact command/action and resulting observable state (HTTP status, headers, body assertions, or Playwright output).
- Verify side effects (draft exclusion from `/posts/secret`, `/feed.xml`, `/sitemap.xml`).
- If Chromium fails to launch locally due to missing `libnspr4.so`, report browser-level steps as skipped with that exact unmet precondition and verify them via CI.

## Feature entry contract

Each feature file uses an H1 title, a short summary paragraph, and four H2 sections in order:
1. `Sub-features`
2. `How to get to it (user POV)`
3. `Driving it with <harness>`
4. `Gotchas`

## Features

- [Browse & filter posts](./home-browse.md) — home page listing, category doors/chips, search, `/` shortcut, and hover lift.
- [Read a post](./post-reading.md) — article header/reading time, adjacent navigation skipping drafts, heading anchors, code copy, and 404 for drafts.
- [Feeds, SEO & OG image](./feeds-seo.md) — `/feed.xml`, `/sitemap.xml`, `/robots.txt`, `/opengraph-image`, and OG color sync check.
- [Theme & static pages](./theme-and-pages.md) — light/dark theme toggle persistence, `/about`, and 404 page.
