#!/bin/bash
# Documentation Sync - runs after fs_write

# Read hook event JSON from stdin
EVENT=$(cat)
FILE_PATH=$(echo "$EVENT" | grep -o '"file_path":"[^"]*"' | cut -d'"' -f4)

# Only check spec files
[[ "$FILE_PATH" != .kiro/specs/* ]] && exit 0

FILENAME=$(basename "$FILE_PATH")
SPEC_DIR=$(dirname "$FILE_PATH")

# Size budgets
case "$FILENAME" in
  requirements.md) BUDGET=80 ;;
  design.md) BUDGET=120 ;;
  tasks.md) BUDGET=60 ;;
  *) exit 0 ;;
esac

LINE_COUNT=$(wc -l < "$FILE_PATH" 2>/dev/null || echo 0)
[[ $LINE_COUNT -gt $BUDGET ]] && echo "⚠ $FILE_PATH: $LINE_COUNT lines (budget: $BUDGET)"

# Section completeness
case "$FILENAME" in
  requirements.md)
    grep -qE "WHEN.*SHALL" "$FILE_PATH" || echo "⚠ $FILE_PATH: no EARS criteria (WHEN/SHALL)"
    ;;
  design.md)
    grep -qE "interface I[A-Z]" "$FILE_PATH" || echo "⚠ $FILE_PATH: no TypeScript interfaces"
    ;;
  tasks.md)
    grep -qE "^- \[[ x]\]" "$FILE_PATH" || echo "⚠ $FILE_PATH: no task checkboxes"
    ;;
esac

# Cross-reference check
grep -oE '\.kiro/specs/[a-z-]+/(requirements|design|tasks)\.md' "$FILE_PATH" 2>/dev/null | while read -r ref; do
  [[ ! -f "$ref" ]] && echo "⚠ $FILE_PATH: references missing file $ref"
done

exit 0
