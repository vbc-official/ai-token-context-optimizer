#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PYTHON_BIN="${PYTHON_BIN:-python3}"
NODE_BIN="${NODE_BIN:-node}"

usage() {
  cat <<'EOF'
Usage: run_token_opt.sh <command> [args...]

Commands:
  estimate <file>               Estimate multi-model tokens
  audit <markdown_file>         Audit AGENTS.md / CLAUDE.md / SKILL.md for bloat
  to-toon <file.json|csv>       Convert JSON/CSV to TOON
  from-toon <file.toon>         Convert TOON back to JSON
  roundtrip <file.json>         Verify lossless JSON -> TOON -> JSON roundtrip
  pack [--dir D] [--max-tokens N]  Pack project context respecting .aiignore
  aiignore [--dir D] [--target F]  Generate .aiignore / .cursorignore / .claudeignore
EOF
}

if [ $# -lt 1 ]; then
  usage
  exit 1
fi

cmd="$1"
shift

case "$cmd" in
  estimate|audit|to-toon|from-toon|roundtrip)
    exec "$PYTHON_BIN" "$SCRIPT_DIR/token_optimizer.py" "$cmd" "$@"
    ;;
  pack)
    exec "$NODE_BIN" "$SCRIPT_DIR/context_packer.ts" "$@"
    ;;
  aiignore)
    exec "$NODE_BIN" "$SCRIPT_DIR/aiignore_generator.js" "$@"
    ;;
  -h|--help|help)
    usage
    ;;
  *)
    echo "Unknown command: $cmd" >&2
    usage >&2
    exit 1
    ;;
esac
