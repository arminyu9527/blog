---
name: verify-blog
description: "Drive and verify the Armin blog (Next.js 16 static MDX web UI, RSS/sitemap/robots/OG routes, and MDX content validation). Use when verifying user-visible changes to pages, search/filter, article reading, theme switching, feeds, or frontmatter validation."
---

# Verify blog

Verification skill for the Next.js 16 static MDX blog at this repo root. It uses the repo's fixture content (`tests/fixtures/content`) so verification never depends on or mutates `content/`.

## Launch

Run one isolated production server against fixture content on a dedicated port and dist dir:

```bash
export RUN_ID="${RUN_ID:-$(date +%s)-$$}"
export VERIFY_PORT="${VERIFY_PORT:-3200}"
export VERIFY_DIST_DIR=".next-verify-$RUN_ID"
export VERIFY_BASE_URL="http://localhost:$VERIFY_PORT"
export VERIFY_STATE="/tmp/blog-verify-$RUN_ID"
export VERIFY_EVIDENCE="/tmp/blog-verify-evidence-$RUN_ID"
mkdir -p "$VERIFY_STATE" "$VERIFY_EVIDENCE"

# Keep a backup so Next.js auto-edits to tsconfig.json are restored on cleanup
cp tsconfig.json "$VERIFY_STATE/tsconfig.json.bak"

# Build once against fixture content (no draft leakage into static output)
BLOG_CONTENT_DIR="tests/fixtures/content" \
NEXT_DIST_DIR="$VERIFY_DIST_DIR" \
SITE_URL="$VERIFY_BASE_URL" \
pnpm build > "$VERIFY_EVIDENCE/build.log" 2>&1

# Start in background and record PID for exact teardown
BLOG_CONTENT_DIR="tests/fixtures/content" \
NEXT_DIST_DIR="$VERIFY_DIST_DIR" \
SITE_URL="$VERIFY_BASE_URL" \
pnpm start --port "$VERIFY_PORT" > "$VERIFY_EVIDENCE/server.log" 2>&1 &
echo $! > "$VERIFY_STATE/server.pid"
```

Wait until ready (process answers HTTP 200 on `/` with the blog heading, not just an open socket):

```bash
for i in $(seq 1 30); do
  if curl -fsS "$VERIFY_BASE_URL/" | grep -q 'id="browse"'; then
    echo "ready at $VERIFY_BASE_URL (pid $(cat "$VERIFY_STATE/server.pid"))"
    break
  fi
  sleep 0.5
done
```

For multiple concurrent runs, pick distinct `VERIFY_PORT` and `RUN_ID`. Each run gets its own `NEXT_DIST_DIR` (`.next-verify-$RUN_ID`), state dir, and evidence dir.

## Doctor

Run this read-only check before driving anything, or whenever behavior looks off:

```bash
.agents/skills/verify-blog/scripts/doctor.sh "$VERIFY_BASE_URL" "$VERIFY_STATE/server.pid"
```

It checks:
- The PID in `$VERIFY_STATE/server.pid` is alive.
- `GET /` returns HTTP 200 and contains `id="browse"` and the fixture post count (`共 3 篇 · 最近发布于 2026-03-05`).
- `GET /posts/secret` returns HTTP 404 (confirms fixture draft is excluded from production output).
- `GET /feed.xml` returns `application/rss+xml` and includes `Alpha`/`Beta`/`Gamma` without `secret`.

## Drive

Read [`features/README.md`](./features/README.md) first, then follow the matching feature file.

Two ways to drive the app:

1. **HTTP / static output checks** (works everywhere, no Chromium system libs needed):
   - Use `curl` against `$VERIFY_BASE_URL` for SSR/static HTML, status codes, headers, `/feed.xml`, `/sitemap.xml`, `/robots.txt`, and `/opengraph-image`.
   - Run `pnpm check` (`oxlint --deny-warnings`, `stylelint`, `check:og`, `tsc --noEmit`) for static rules.
2. **Browser checks via Playwright** (requires Chromium system libs — `libnspr4.so` on Linux):
   - Run targeted specs or the full suite:
     - `pnpm test -- tests/home.spec.ts`
     - `pnpm test -- tests/post.spec.ts`
     - `pnpm test -- tests/site.spec.ts`
     - `pnpm test -- tests/interaction.spec.ts`
     - `pnpm test -- tests/content-validation.spec.ts`
   - Note: `playwright.config.ts` starts its own production build on port `3100` with `NEXT_DIST_DIR=.next-test` and `reuseExistingServer: false`. Do not run two Playwright suites concurrently.
   - Visual snapshot tests (`tests/visual.spec.ts`) are CI-only because Ubuntu 24.04 and CI (Ubuntu 26.04) render fonts differently. Run them on GitHub Actions, not locally.

Prefer stable handles from the repo: ARIA roles and accessible names (`按分类浏览`, `按分类筛选`, `搜索文章`, `相邻文章`, `切换深浅色主题`, `复制`), headings, and route paths (`/`, `/posts/alpha`, `/about`, `/feed.xml`, `/sitemap.xml`, `/robots.txt`).

## Evidence

Keep all proof artifacts in `$VERIFY_EVIDENCE` (never inside `$VERIFY_STATE` or the repo working tree):

- `build.log`: output of `pnpm build` against fixture content.
- `server.log`: output of `pnpm start`.
- `doctor.txt`: output of `doctor.sh`.
- Route probes: status codes, headers, and response bodies (e.g. `feed.xml`, `sitemap.xml`, `robots.txt`, `opengraph-image.png`, `home.html`, `post-alpha.html`, `secret-status.txt`).
- Playwright outputs when Chromium deps are available: list output, traces on failure (`test-results/`).

Proof standards:
- Exercise real routes and user-facing interactions, not internal `lib/` functions.
- Record the action and resulting state (status code, body/header match, or ARIA assertion).
- For HTTP-level checks, verify side effects alongside HTML (e.g. draft excluded from `/posts/secret`, `/feed.xml`, `/sitemap.xml`).
- Local Ubuntu 24.04 may lack `libnspr4.so`; if Playwright fails to launch Chromium, report that exact browser-layer verification as skipped with the unmet precondition and rely on CI (`gh pr checks`) for full browser + visual checks.

## Cleanup

Tear down only the process you started, and remove scratch state and the temporary dist dir. Never kill by process name.

```bash
.agents/skills/verify-blog/scripts/cleanup.sh "$VERIFY_STATE/server.pid" "$VERIFY_DIST_DIR" "$VERIFY_STATE"
```

Cleanup removes:
- The PID recorded in `server.pid` (and its child process group if still running).
- `$VERIFY_DIST_DIR` (`.next-verify-$RUN_ID`).
- Restores `tsconfig.json` from `$VERIFY_STATE/tsconfig.json.bak` if present (Next.js appends custom `NEXT_DIST_DIR` type paths to `tsconfig.json` during `pnpm build`).
- `$VERIFY_STATE`.

Cleanup **never** deletes `$VERIFY_EVIDENCE`.

## Helpers

- `scripts/doctor.sh <base_url> <pid_file>`: read-only health and fixture-identity check.
  Example: `.agents/skills/verify-blog/scripts/doctor.sh "$VERIFY_BASE_URL" "$VERIFY_STATE/server.pid"`
- `scripts/cleanup.sh <pid_file> <dist_dir> <state_dir>`: exact PID teardown and scratch-dir cleanup.
  Example: `.agents/skills/verify-blog/scripts/cleanup.sh "$VERIFY_STATE/server.pid" "$VERIFY_DIST_DIR" "$VERIFY_STATE"`
