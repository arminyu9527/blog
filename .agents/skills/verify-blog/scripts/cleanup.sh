#!/usr/bin/env bash
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "usage: $0 <pid_file> <dist_dir> <state_dir>" >&2
  exit 2
fi

PID_FILE="$1"
DIST_DIR="$2"
STATE_DIR="$3"

if [ -f "$PID_FILE" ]; then
  PID="$(cat "$PID_FILE")"
  if [ -n "$PID" ] && kill -0 "$PID" 2>/dev/null; then
    # Kill child processes started by pnpm start, then the parent PID
    pkill -TERM -P "$PID" 2>/dev/null || true
    kill -TERM "$PID" 2>/dev/null || true
    for _ in $(seq 1 20); do
      kill -0 "$PID" 2>/dev/null || break
      sleep 0.2
    done
    if kill -0 "$PID" 2>/dev/null; then
      pkill -KILL -P "$PID" 2>/dev/null || true
      kill -KILL "$PID" 2>/dev/null || true
    fi
  fi
fi

if [ -n "$DIST_DIR" ] && [ "$DIST_DIR" != "." ] && [ "$DIST_DIR" != "/" ]; then
  case "$DIST_DIR" in
    .next-verify-*) rm -rf -- "$DIST_DIR" ;;
    *) echo "SKIP: refusing to remove unexpected dist dir '$DIST_DIR'" >&2 ;;
  esac
fi

if [ -f "$STATE_DIR/tsconfig.json.bak" ]; then
  cp "$STATE_DIR/tsconfig.json.bak" tsconfig.json
fi

if [ -n "$STATE_DIR" ] && [ "$STATE_DIR" != "/" ]; then
  case "$STATE_DIR" in
    /tmp/blog-verify-*) rm -rf -- "$STATE_DIR" ;;
    *) echo "SKIP: refusing to remove unexpected state dir '$STATE_DIR'" >&2 ;;
  esac
fi

echo "cleaned pid_file=$PID_FILE dist_dir=$DIST_DIR state_dir=$STATE_DIR"
