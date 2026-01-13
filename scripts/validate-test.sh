#!/bin/bash
# Test Coverage Skill - Test Validation Script
# Runs a specific test file and reports results

set -e

TEST_FILE="$1"
PROJECT_DIR="$2"

if [ -z "$TEST_FILE" ]; then
  echo "Usage: validate-test.sh <test-file-path> [project-dir]"
  exit 1
fi

# Change to project directory if provided
if [ -n "$PROJECT_DIR" ]; then
  cd "$PROJECT_DIR"
fi

# Check if test file exists
if [ ! -f "$TEST_FILE" ]; then
  echo "Error: Test file not found: $TEST_FILE"
  exit 1
fi

echo "Validating test file: $TEST_FILE"
echo "========================================"

# Run the specific test file
echo "Running tests..."
if npm test -- "$TEST_FILE" --silent; then
  echo "✓ All tests passed"
  TEST_RESULT="PASS"
else
  echo "✗ Some tests failed"
  TEST_RESULT="FAIL"
  exit 1
fi

# Run coverage for this specific test
echo ""
echo "Analyzing coverage..."
TEST_NAME=$(basename "$TEST_FILE" | sed 's/\.test\.tsx\?//')
npm test -- --coverage --testPathPattern="$TEST_NAME" --silent 2>&1 > /dev/null || true

# Check if coverage was generated
if [ -f "coverage/coverage-summary.json" ]; then
  echo "✓ Coverage data generated"

  # Try to find coverage for the source file
  SOURCE_FILE=$(echo "$TEST_FILE" | sed 's/tests/src/' | sed 's/\.test\././')

  if [ -f "coverage/coverage-summary.json" ]; then
    echo ""
    echo "Coverage Summary:"
    echo "========================================"

    # Use jq if available, otherwise basic grep
    if command -v jq &> /dev/null; then
      jq -r "
        .\"$SOURCE_FILE\" |
        \"Lines: \\(.lines.pct)%\n\" +
        \"Functions: \\(.functions.pct)%\n\" +
        \"Branches: \\(.branches.pct)%\n\" +
        \"Statements: \\(.statements.pct)%\"
      " coverage/coverage-summary.json 2>/dev/null || echo "Coverage data not found for $SOURCE_FILE"
    else
      echo "Install jq for detailed coverage analysis"
      echo "Coverage file available at: coverage/coverage-summary.json"
    fi
  fi
else
  echo "Warning: Coverage data not generated"
fi

echo ""
echo "========================================"
echo "Validation Result: $TEST_RESULT"

exit 0
