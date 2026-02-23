#!/bin/bash
# Specification Validator - runs on agent spawn

SPECS_DIR=".kiro/specs"

if [[ ! -d "$SPECS_DIR" ]]; then
  echo "📋 No specs directory found. Start with your first feature spec in .kiro/specs/"
  exit 0
fi

READY=()
INCOMPLETE=()
TOTAL_SPECS=0

for spec_dir in "$SPECS_DIR"/*/ ; do
  [[ -d "$spec_dir" ]] || continue
  TOTAL_SPECS=$((TOTAL_SPECS + 1))
  
  spec_name=$(basename "$spec_dir")
  issues=()
  
  # Check required files
  [[ ! -f "$spec_dir/requirements.md" ]] && issues+=("missing requirements.md")
  [[ ! -f "$spec_dir/design.md" ]] && issues+=("missing design.md")
  [[ ! -f "$spec_dir/tasks.md" ]] && issues+=("missing tasks.md")
  
  # Validate content if files exist
  if [[ -f "$spec_dir/requirements.md" ]]; then
    grep -qE "WHEN.*SHALL" "$spec_dir/requirements.md" || issues+=("no EARS criteria in requirements.md")
  fi
  
  if [[ -f "$spec_dir/design.md" ]]; then
    grep -qE "(Architecture|Data Model|API|Interface)" "$spec_dir/design.md" || issues+=("missing key sections in design.md")
  fi
  
  if [[ -f "$spec_dir/tasks.md" ]]; then
    grep -qE "^- \[[ x]\]" "$spec_dir/tasks.md" || issues+=("no task checkboxes in tasks.md")
  fi
  
  # Check line count budget (250 total)
  total_lines=0
  for file in requirements.md design.md tasks.md; do
    [[ -f "$spec_dir/$file" ]] && total_lines=$((total_lines + $(wc -l < "$spec_dir/$file")))
  done
  [[ $total_lines -gt 250 ]] && issues+=("exceeds 250-line budget ($total_lines lines)")
  
  if [[ ${#issues[@]} -eq 0 ]]; then
    READY+=("$spec_name")
  else
    INCOMPLETE+=("$spec_name: ${issues[*]}")
  fi
done

if [[ $TOTAL_SPECS -eq 0 ]]; then
  echo "📋 No specs yet. Start with your first feature spec in .kiro/specs/"
  exit 0
fi

echo "📋 Spec Status:"
[[ ${#READY[@]} -gt 0 ]] && printf "  ✓ Ready: %s\n" "${READY[@]}"
[[ ${#INCOMPLETE[@]} -gt 0 ]] && printf "  ⚠ Incomplete:\n" && printf "    - %s\n" "${INCOMPLETE[@]}"
