# Theme & static pages

Light/dark theme switching with persistence across reloads and navigation, the `/about` page, and the 404 page.

## Sub-features

- `THEME-SYSTEM`: Defaults `html[data-theme]` to the system `prefers-color-scheme`.
- `THEME-TOGGLE`: Clicking `切换深浅色主题` flips `data-theme`, persists across reload and navigation to `/about`, and shares the `.lift` hover effect.
- `PAGE-ABOUT`: `/about` renders `content/about.mdx` (`fixture-about-marker` in fixture content) and author card with avatar image.
- `PAGE-404`: Unknown path `/no-such-page` returns HTTP 404 with `这一页不存在` and a `回到首页` link to `/`.

## How to get to it (user POV)

- Click the theme toggle button in the top navigation bar.
- Click `关于` in the header or `更多关于我 →` on the home page.
- Navigate to any non-existent URL.

## Driving it with curl + Playwright

Preconditions: Server running on `$VERIFY_BASE_URL` and `doctor.sh` passes (for HTTP checks); Chromium system libs installed (for Playwright checks).

- **About page (`PAGE-ABOUT`)**: `curl -fsS "$VERIFY_BASE_URL/about" > "$VERIFY_EVIDENCE/about.html"` → contains `fixture-about-marker`.
- **404 page (`PAGE-404`)**: `curl -s -o "$VERIFY_EVIDENCE/404.html" -w '%{http_code}\n' "$VERIFY_BASE_URL/no-such-page"` → prints `404` and body contains `这一页不存在`.
- **Theme persistence (`THEME-SYSTEM`, `THEME-TOGGLE`)**: `pnpm test -- tests/site.spec.ts` → all 9 tests pass.

## Gotchas

- `THEME-TOGGLE` requires JavaScript execution in a real browser; `curl` only sees the initial `data-theme="light"` attribute in static HTML.
- Visual baselines for light/dark themes on desktop/mobile are compared in CI only (`tests/visual.spec.ts`).
