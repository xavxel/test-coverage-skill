#!/bin/bash
# Test Coverage Skill - Coverage Analysis Script
# Runs npm test with coverage and outputs coverage summary

set -e  # Exit on error

# Change to project directory if provided
if [ -n "$1" ]; then
  cd "$1"
fi

# Check if package.json exists
if [ ! -f "package.json" ]; then
  echo "Error: No package.json found in current directory"
  exit 1
fi

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
  echo "Warning: node_modules not found. You may need to run 'npm install' first"
fi

# Run coverage
echo "Running test coverage analysis..."
npm test -- --coverage --coverageReporters=json-summary --silent 2>&1 > /dev/null || true

# Check if coverage file was generated
if [ -f "coverage/coverage-summary.json" ]; then
  cat coverage/coverage-summary.json
  exit 0
else
  echo "Error: Coverage file not generated. Check if Jest is properly configured."
  echo "Ensure jest.config.js exists and has coverage settings."
  exit 1
fi
