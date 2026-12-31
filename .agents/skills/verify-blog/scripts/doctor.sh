#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 2 ]; then
  echo "usage: $0 <base_url> <pid_file>" >&2
  exit 2
fi

BASE_URL="${1%/}"
PID_FILE="$2"

if [ ! -f "$PID_FILE" ]; then
  echo "FAIL: pid file not found: $PID_FILE" >&2
  exit 1
fi

PID="$(cat "$PID_FILE")"
if ! kill -0 "$PID" 2>/dev/null; then
  echo "FAIL: server process $PID is not running" >&2
  exit 1
fi

HOME_BODY="$(curl -fsS "$BASE_URL/")"
echo "$HOME_BODY" | grep -q 'id="browse"' || { echo "FAIL: / missing id=\"browse\"" >&2; exit 1; }
echo "$HOME_BODY" | grep -q '共 3 篇 · 最近发布于 2026-03-05' || { echo "FAIL: / missing fixture post count" >&2; exit 1; }

SECRET_STATUS="$(curl -s -o /dev/null -w '%{http_code}' "$BASE_URL/posts/secret")"
if [ "$SECRET_STATUS" != "404" ]; then
  echo "FAIL: /posts/secret returned HTTP $SECRET_STATUS (expected 404)" >&2
  exit 1
fi

FEED_HEADERS="$(curl -fsSI "$BASE_URL/feed.xml")"
echo "$FEED_HEADERS" | grep -iq '^content-type:.*application/rss+xml' || { echo "FAIL: /feed.xml wrong content-type" >&2; exit 1; }
FEED_BODY="$(curl -fsS "$BASE_URL/feed.xml")"
if echo "$FEED_BODY" | grep -q 'secret'; then
  echo "FAIL: /feed.xml leaked draft post 'secret'" >&2
  exit 1
fi

echo "OK: pid=$PID url=$BASE_URL home=200 secret=404 feed=rss(no-draft)"
