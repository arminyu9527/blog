# Feeds, SEO & OG image

Machine-readable endpoints (`/feed.xml`, `/sitemap.xml`, `/robots.txt`), the Open Graph image (`/opengraph-image`), and static verification that OG colors match `app/tokens.css`.

## Sub-features

- `FEED-RSS`: `/feed.xml` returns `application/rss+xml`, lists published posts newest-first with full URLs, and excludes drafts.
- `FEED-SITEMAP`: `/sitemap.xml` includes `/`, `/about`, and published posts with `<lastmod>` using `updated` when present.
- `FEED-ROBOTS`: `/robots.txt` allows crawling and points to `<SITE_URL>/sitemap.xml`.
- `FEED-OG`: Pages expose `og:image` returning HTTP 200 `image/png`.
- `FEED-OG-COLORS`: `app/opengraph-image.tsx` `COLORS` matches `app/tokens.css` light theme and category tokens, with no stray hex values outside `COLORS`.

## How to get to it (user POV)

- Click `RSS` in the header, hero CTA, subscribe card, or footer.
- Crawlers and social scrapers fetch `/sitemap.xml`, `/robots.txt`, and `meta[property="og:image"]`.

## Driving it with curl + Node

Preconditions: Server running on `$VERIFY_BASE_URL` and `doctor.sh` passes.

- **RSS (`FEED-RSS`)**: `curl -fsSi "$VERIFY_BASE_URL/feed.xml" > "$VERIFY_EVIDENCE/feed.xml"` → `Content-Type` includes `application/rss+xml`, contains `Beta`/`Gamma`/`Alpha` in order, does not contain `secret`.
- **Sitemap (`FEED-SITEMAP`)**: `curl -fsS "$VERIFY_BASE_URL/sitemap.xml" > "$VERIFY_EVIDENCE/sitemap.xml"` → contains `$VERIFY_BASE_URL`, `/about`, `/posts/alpha`, `/posts/beta` (with `lastmod` `2026-04-01`), `/posts/gamma`, and no `secret`.
- **Robots (`FEED-ROBOTS`)**: `curl -fsS "$VERIFY_BASE_URL/robots.txt" > "$VERIFY_EVIDENCE/robots.txt"` → contains `Allow: /` and `Sitemap: $VERIFY_BASE_URL/sitemap.xml`.
- **OG image (`FEED-OG`)**: Extract `og:image` from `/posts/alpha` or fetch `/opengraph-image` directly → `curl -fsSI "$VERIFY_BASE_URL/opengraph-image"` returns HTTP 200 with `content-type: image/png`.
- **OG color sync (`FEED-OG-COLORS`)**: `pnpm check:og` → exits 0.

## Gotchas

- `app/opengraph-image.tsx` fetches a Noto Sans SC subset from Google Fonts at build/request time; in offline environments the image still renders using the fallback font.
- `SITE_URL` must match `$VERIFY_BASE_URL` during build, otherwise `<link>` in `/feed.xml` and `<loc>` in `/sitemap.xml` will point to the default domain instead of the verification server.
