#!/bin/bash
# Test Coverage Skill - Pattern Finder Script
# Finds high-coverage test files that can serve as pattern examples

set -e

# Change to project directory if provided
if [ -n "$1" ]; then
  cd "$1"
fi

COVERAGE_FILE="coverage/coverage-summary.json"
THRESHOLD="${2:-85}"  # Default threshold is 85%

# Check if coverage file exists
if [ ! -f "$COVERAGE_FILE" ]; then
  echo "Error: Coverage file not found at $COVERAGE_FILE"
  echo "Run analyze-coverage.sh first to generate coverage data"
  exit 1
fi

# Check if jq is available
if ! command -v jq &> /dev/null; then
  echo "Warning: jq not installed. Using basic grep/sed parsing."
  echo "Install jq for better results: brew install jq (macOS) or apt-get install jq (Linux)"

  # Fallback: basic pattern matching without jq
  # This is less reliable but works without jq
  grep -o '"[^"]*src/[^"]*"' "$COVERAGE_FILE" | tr -d '"' | while read source_file; do
    # Very basic coverage check - just check if file exists in coverage
    test_file=$(echo "$source_file" | sed 's/src/tests/' | sed 's/\.tsx\?/.test&/')
    if [ -f "$test_file" ]; then
      echo "$test_file"
    fi
  done
  exit 0
fi

# Use jq to find high-coverage files
echo "Finding test files with coverage >$THRESHOLD%..."

jq -r "
  to_entries[] |
  select(
    .key != \"total\" and
    .value.lines.pct > $THRESHOLD
  ) |
  .key
" "$COVERAGE_FILE" | while read source_file; do
  # Convert source file path to test file path
  # Try multiple patterns
  test_file_1=$(echo "$source_file" | sed 's|/src/|/tests/|' | sed 's/\.tsx\?/.test&/')
  test_file_2=$(echo "$source_file" | sed 's/\.tsx\?/.test&/')
  test_file_3=$(dirname "$source_file")/__tests__/$(basename "$source_file" | sed 's/\.tsx\?/.test&/')

  # Check which pattern matches
  if [ -f "$test_file_1" ]; then
    echo "$test_file_1"
  elif [ -f "$test_file_2" ]; then
    echo "$test_file_2"
  elif [ -f "$test_file_3" ]; then
    echo "$test_file_3"
  fi
done | sort | uniq

exit 0
