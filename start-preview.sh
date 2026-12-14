#!/usr/bin/env bash
set -e

cd /Users/gweondohee/Documents/Codex/2026-07-14/new-chat
export PATH="/Users/gweondohee/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin:/Users/gweondohee/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/fallback:$PATH"

/Users/gweondohee/.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/fallback/pnpm run dev
