# Browse & filter posts

Home page listing of published posts ordered newest-first, with category doors, category filter chips, live search, and the `/` keyboard shortcut.

## Sub-features

- `HOME-LIST`: Lists published posts newest-first (`beta`, `gamma`, `alpha`) and excludes draft `secret`.
- `HOME-STATS`: Shows post count and latest publish date (`共 3 篇 · 最近发布于 2026-03-05`).
- `HOME-CATS`: Hides empty categories; shows only `开发` (2) and `随笔` (1).
- `HOME-DOOR`: Clicking a category door filters the list, marks the matching chip `aria-pressed="true"`, and scrolls `#browse` into view.
- `HOME-SEARCH`: Filters by title or summary (case-insensitive), combines with category filter, and shows `没有匹配的文章` when empty.
- `HOME-SLASH`: Pressing `/` focuses the search box without typing `/` into it.
- `HOME-HOVER`: Cards lift 2px (`shadow-md` → `shadow-lg`), doors lift 2px with tilt, buttons lift 1px (`shadow-sm` → `shadow-md`).

## How to get to it (user POV)

- Open `/` directly.
- Click the site logo or `文章` link in the top navigation bar.
- Click `← 全部文章` from an article page or `回到首页` from a 404 page.

## Driving it with curl + Playwright

Preconditions: Server running on `$VERIFY_BASE_URL` and `doctor.sh` passes (for HTTP checks); Chromium system libs installed (for Playwright checks).

- **HTTP static listing (`HOME-LIST`, `HOME-STATS`)**: `curl -fsS "$VERIFY_BASE_URL/" | tee "$VERIFY_EVIDENCE/home.html" | grep -E '共 3 篇|Beta|Gamma|Alpha'` → exits 0; `grep -q 'secret' "$VERIFY_EVIDENCE/home.html"` must fail.
- **Full interactive flows (`HOME-CATS`, `HOME-DOOR`, `HOME-SEARCH`, `HOME-SLASH`)**: `pnpm test -- tests/home.spec.ts` → all 9 tests pass.
- **Hover lift (`HOME-HOVER`)**: `pnpm test -- tests/interaction.spec.ts` → all 4 tests pass.

## Gotchas

- `tests/home.spec.ts` starts its own production build on port `3100`; do not confuse it with a background server on `$VERIFY_PORT` (`3200`).
- Local Ubuntu 24.04 may lack `libnspr4.so`, causing Playwright Chromium launch to fail. Do not weaken assertions; report browser tests as skipped locally and run CI for proof.
- Before React hydrates, clicks/keystrokes on chips or `/` may be ignored; `tests/helpers.ts` uses `untilInteractive` to retry.
