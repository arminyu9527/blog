# Read a post

Article detail page showing category, title, publish/update dates, reading time, heading anchors, code block copy button, adjacent post navigation, and 404 handling for drafts or unknown slugs.

## Sub-features

- `POST-HEAD`: Renders category, H1 title, publish date, optional update date, summary lead, and reading time (minimum 1 minute; code blocks excluded from word count).
- `POST-NAV`: `较早一篇` / `较新一篇` links follow publish date and skip drafts (`gamma` links directly to `beta` and `alpha`).
- `POST-ANCHOR`: H2 and H3 headings have `id` attributes and anchor links pointing to `#<id>`.
- `POST-COPY`: Code block `复制` button copies raw code to clipboard and changes label to `已复制`.
- `POST-404`: Draft (`/posts/secret`) and unknown slug (`/posts/does-not-exist`) return HTTP 404 with `这一页不存在` and `noindex`.

## How to get to it (user POV)

- Click any post card on `/`.
- Click `较早一篇` or `较新一篇` inside another article.
- Navigate directly to `/posts/<slug>`.

## Driving it with curl + Playwright

Preconditions: Server running on `$VERIFY_BASE_URL` and `doctor.sh` passes (for HTTP checks); Chromium system libs installed (for Playwright checks).

- **HTTP article check (`POST-HEAD`, `POST-NAV`, `POST-ANCHOR`)**: `curl -fsS "$VERIFY_BASE_URL/posts/alpha" > "$VERIFY_EVIDENCE/post-alpha.html"` → contains `Alpha`, `发布于 2026年1月10日`, `阅读约 2 分钟`, and anchor links for `安装步骤` and `细节说明`.
- **Draft 404 check (`POST-404`)**: `curl -s -o "$VERIFY_EVIDENCE/secret.html" -w '%{http_code}\n' "$VERIFY_BASE_URL/posts/secret"` → prints `404`, body contains `这一页不存在` and `noindex`.
- **Browser flows (`POST-COPY`, full assertions)**: `pnpm test -- tests/post.spec.ts` → all 8 tests pass.

## Gotchas

- Clipboard test in `tests/post.spec.ts` requires Chromium permissions `clipboard-read` and `clipboard-write` (already granted in the spec).
- If local Chromium lacks `libnspr4.so`, `POST-COPY` cannot be verified locally; report it as skipped and verify via CI.
