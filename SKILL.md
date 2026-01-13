---
name: test-coverage
description: Intelligent test coverage improvement using pattern learning from high-coverage tests across NPM projects. Learns from existing test patterns to generate comprehensive, project-specific test suites.
---

# Test Coverage Skill

An agentic skill for improving test coverage in NPM/Jest projects through intelligent pattern learning and test generation.

## Overview

This skill analyzes your codebase, learns from existing high-coverage tests, and generates comprehensive test suites that follow your project's conventions. It's designed to help you achieve 85%+ code coverage by understanding what makes effective tests.

## Capabilities

1. **Coverage Gap Analysis**: Identify untested files and coverage gaps
2. **Pattern Learning**: Extract successful test patterns from high-coverage tests
3. **Intelligent Test Generation**: Create comprehensive tests following project patterns
4. **Multi-Repo Learning**: Learn from patterns across multiple NPM repositories
5. **Validation & Iteration**: Run tests, fix failures, verify improvements

## Invocation Modes

- `/test-coverage` - Interactive mode (prompts for file selection)
- `/test-coverage analyze` - Analysis only (show coverage gaps and priorities)
- `/test-coverage <file-path>` - Generate tests for specific file
- `/test-coverage improve <test-file>` - Add tests to existing test file

## Pre-Execution: Performance Tracking Setup

**Step 0.1: Check Performance Tracking Mode**

Read `repo-references.json` to determine tracking mode:
```json
"performanceTracking": {
  "mode": "full" | "lightweight" | "off"
}
```

**If mode = "full"**:
- Track ALL operations with timestamps
- Show detailed breakdown in output
- Log comprehensive data to performance-log.md
- **Warning**: Adds 5-10% overhead

**If mode = "lightweight"**:
- Track ONLY slow operations (npm test)
- Show minimal timing in output
- Log only key metrics to performance-log.md
- **Overhead**: ~1-2%

**If mode = "off"**:
- No tracking
- Maximum throughput
- No logs written

**Step 0.2: Increment Run Counter & Check Deprecation**

1. **Read run counter**:
   ```bash
   cat ~/.claude/skills/test-coverage/patterns/.run-counter
   # Returns: N (number of runs)
   ```

2. **Increment counter**:
   ```bash
   echo $((N + 1)) > ~/.claude/skills/test-coverage/patterns/.run-counter
   ```

3. **Check if mode should be deprecated**:
   ```javascript
   const runCount = parseInt(runCounter);
   const trackingMode = config.performanceTracking.mode;

   // Auto-suggest mode change based on run count
   if (trackingMode === 'full' && runCount >= 20) {
     showDeprecationWarning = true;
     suggestedMode = 'lightweight';
   } else if (trackingMode === 'lightweight' && runCount >= 50) {
     showDeprecationWarning = true;
     suggestedMode = 'off';
   }
   ```

**Step 0.3: Display Performance Warning**

**If full mode** (always show):
```
⚠️  Performance Tracking: FULL mode enabled
    This adds ~5-10% overhead. Useful for optimization.
    Run: #{{run_count}}

    {{#if run_count >= 20}}
    🔔 RECOMMENDATION: Switch to 'lightweight' mode now
       You've run the skill {{run_count}} times - enough data collected.
       Lightweight mode reduces overhead to ~1-2%.
    {{else}}
    💡 Tip: Switch to 'lightweight' after 20 runs ({{20 - run_count}} remaining)
    {{/if}}

    To switch:
    Edit: ~/.claude/skills/test-coverage/patterns/repo-references.json
    Change: "mode": "full" → "mode": "lightweight"
```

**If lightweight mode and run_count >= 50**:
```
💡 Performance Tracking: LIGHTWEIGHT mode
   Run: #{{run_count}}

   🔔 RECOMMENDATION: Consider disabling tracking (mode: "off")
      You've collected substantial performance data.
      Disabling tracking maximizes throughput.

   To disable:
   Edit: ~/.claude/skills/test-coverage/patterns/repo-references.json
   Change: "mode": "lightweight" → "mode": "off"
```

**Step 0.3: Initialize Timing**

```javascript
const timings = {
  start: Date.now(),
  phases: {}
};

function trackTime(operation) {
  const trackingMode = config.performanceTracking.mode;

  // Full mode: track everything
  if (trackingMode === 'full') {
    return Date.now();
  }

  // Lightweight: only track slow operations
  if (trackingMode === 'lightweight') {
    const slowOps = ['coverage_analysis', 'test_validation', 'total'];
    if (slowOps.includes(operation)) {
      return Date.now();
    }
  }

  // Off mode: no tracking
  return null;
}
```

---

## Pre-Execution: Load Learning Files

**CRITICAL**: Before executing ANY phase, load these knowledge files to learn from past mistakes and cross-repo insights:

**⏱️ START TIMER** (if tracking enabled)

1. **Read lessons-learned.md**
   - File: `~/.claude/skills/test-coverage/patterns/lessons-learned.md`
   - Purpose: Avoid repeating common mistakes
   - Focus on: "Common Failures and Solutions" section
   - Action: Load all anti-patterns and failure solutions into memory

2. **Read cross-repo-learning.md**
   - File: `~/.claude/skills/test-coverage/patterns/cross-repo-learning.md`
   - Purpose: Apply best practices from multiple repositories
   - Focus on: "Pattern Voting & Best Practice Selection" section
   - Action: Understand which patterns work best across repos

3. **Read skill-health-tracking.md**
   - File: `~/.claude/skills/test-coverage/patterns/skill-health-tracking.md`
   - Purpose: Identify deprecated patterns and track feature effectiveness
   - Focus on: "Current Flags" and "Detrimental Features to Flag" sections
   - Action: Avoid using flagged/deprecated patterns

4. **Check repo-references.json**
   - File: `~/.claude/skills/test-coverage/patterns/repo-references.json`
   - Purpose: Know which repositories to learn from
   - Action: Read configuration to understand scan mode

   **Scan Modes**:
   - **lazy** (DEFAULT): Only read the reference test files listed, never run tests in other repos
   - **eager**: Run coverage analysis in other repos to discover new high-coverage tests
   - **manual**: Only scan other repos when user explicitly requests
   - **disabled**: Never scan other repos, use only patterns already in pattern-library.md

   **What Actually Happens** (lazy mode):
   ```javascript
   for (const repo of repos) {
     // ✅ READ reference test files (e.g., ClaimInfo.test.tsx)
     const testFile = readFile(repo.path + repo.referenceTests[0]);

     // ✅ EXTRACT patterns from test code
     const patterns = extractPatterns(testFile);

     // ❌ NEVER run npm test in other repo
     // ❌ NEVER execute tests in other repo
     // ❌ NEVER modify other repo

     // ✅ STORE patterns for use in current repo
     patternLibrary.add(patterns);
   }
   ```

   **Performance**: Lazy mode is fast (just reads text files), eager mode is slow (runs coverage in all repos)

**Why This Matters**:
- Prevents repeating mistakes from previous runs
- Applies proven patterns from high-coverage tests across multiple repos
- Avoids deprecated or flagged patterns
- Ensures continuous learning and improvement

**Execution Order**:
```
1. Load lessons-learned.md → Know what NOT to do
2. Load cross-repo-learning.md → Know what TO do
3. Load skill-health-tracking.md → Know what to avoid/flag
4. Load repo-references.json → Know where to learn from
5. THEN proceed to Phase 1: Context Gathering
```

---

## Execution Flow

### Phase 1: Context Gathering

Before generating any tests, gather comprehensive context about the project and its test patterns.

#### Step 1.1: Identify Project Type and Configuration

```bash
# Check for package.json
if [ -f package.json ]; then
  # NPM project - read Jest configuration
  # Check jest.config.js or package.json jest section
fi
```

Actions:
1. Read `package.json` to confirm NPM project
2. Read `jest.config.js` if it exists, otherwise check `package.json` for jest configuration
3. Extract:
   - Coverage thresholds (e.g., branches: 85, functions: 85, lines: 85, statements: 85)
   - Test file patterns (e.g., tests/, **/*.test.ts)
   - Setup files (e.g., jest.setup.js)
   - Module name mappers (path aliases)
   - Transform patterns (ts-jest, etc.)

#### Step 1.2: Run Coverage Analysis

```bash
npm test -- --coverage --coverageReporters=json-summary
```

Actions:
1. Run npm test with coverage flags
2. Read `coverage/coverage-summary.json`
3. Parse coverage data for all files
4. Categorize files:
   - **Critical**: 0% coverage (never tested)
   - **Low**: <50% coverage
   - **Medium**: 50-85% coverage
   - **Good**: >85% coverage
5. Prioritize by:
   - Coverage level (lowest first)
   - File type (pages > API > components > utils)
   - Business criticality

#### Step 1.3: Find High-Coverage Test Examples

Actions:
1. From coverage data, identify source files with >85% coverage
2. Map source files to test files:
   - `src/pages/Component.tsx` → `tests/pages/Component.test.tsx`
   - Check multiple possible patterns (adjacent tests/, __tests__, etc.)
3. Read top 3-5 high-coverage test files
4. Extract patterns:
   - How mocks are set up (before imports, module-level)
   - How fixtures are structured (rich data, variations)
   - How tests are organized (describe blocks, scenarios)
   - How Redux is tested (createTestStore pattern)
   - How APIs are mocked (mockRequest pattern)
   - Edge case strategies

#### Step 1.4: Understand Target File

If user specified a file or selected one:
1. Read the source file completely
2. Analyze structure:
   - Is it a React component? (contains JSX/TSX)
   - Is it an API service? (contains axios/fetch)
   - Is it a Redux slice? (contains createSlice)
   - Is it a utility? (pure functions only)
3. Identify:
   - All exported functions/components
   - All imported dependencies
   - TypeScript types and interfaces
   - Props structure (for components)
   - State management (useState, Redux hooks)
   - API calls
4. Determine test file path following project convention

### Phase 2: Pattern Extraction and Matching

Learn from existing successful tests and choose appropriate patterns.

#### Step 2.1: Load Pattern Library

Actions:
1. Read `~/.claude/skills/test-coverage/patterns/pattern-library.md`
2. Load all documented patterns into memory
3. Read `~/.claude/skills/test-coverage/patterns/repo-references.json`
4. Get reference repos and their high-coverage test files

#### Step 2.2: Extract Project-Specific Patterns

For each high-coverage test file found:

**Mock Patterns**:
```typescript
// Pattern: Module mocks before imports
jest.mock('../../api/service', () => ({
  apiCall: jest.fn()
}));

// Pattern: React Router mocking
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));
```

**Fixture Patterns**:
```typescript
// Pattern: Rich typed fixtures
const mockData: TypeName = {
  field1: 'value',
  nested: { ... }
};
```

**Test Organization Patterns**:
```typescript
// Pattern: Scenario-based describes
describe('ComponentName', () => {
  beforeEach(() => jest.clearAllMocks());

  describe('Rendering', () => { ... });
  describe('User Interactions', () => { ... });
  describe('Edge Cases', () => { ... });
});
```

**Redux Testing Pattern**:
```typescript
// Pattern: Test store helper
const createTestStore = (preloadedState = {}) => {
  return configureStore({
    reducer: { slice: reducer },
    preloadedState: { slice: preloadedState }
  });
};
```

#### Step 2.3: Select Applicable Patterns for Target File

Decision tree:
- **React Component** + **Redux** → Use createTestStore pattern + component template
- **React Component** + **Routing** → Use router mocking pattern
- **React Component** + **API calls** → Use API mocking pattern
- **API Service** → Use API template with success/error paths
- **Redux Slice** → Use Redux template with action/reducer tests
- **Utility Function** → Use utility template with edge cases

#### Step 2.4: Choose Template

Templates located in `~/.claude/skills/test-coverage/templates/`:
- `component-test.template.ts` - For React components
- `api-test.template.ts` - For API services
- `redux-test.template.ts` - For Redux slices
- `util-test.template.ts` - For utility functions

### Phase 3: Intelligent Test Generation

Generate comprehensive test suite based on file analysis and patterns.

#### Step 3.1: Plan Test Coverage

Based on target file analysis, plan test cases:

**For Components**:
- Rendering tests (3-5):
  - Renders without crashing
  - Displays expected text/elements
  - Applies correct styles/classes
  - Shows/hides conditional elements

- Interaction tests (5-15):
  - Click handlers work
  - Form inputs update state
  - Validation works
  - Navigation works (if applicable)
  - API calls triggered (if applicable)

- State tests (3-8 if Redux):
  - Initial state renders correctly
  - State changes update UI
  - Selectors work
  - Dispatched actions work

- Edge case tests (5-10):
  - Empty data arrays
  - Null/undefined values
  - Negative numbers
  - Missing nested properties
  - Error states
  - Loading states

**For API Services**:
- Success path tests (1 per function)
- Error path tests (1 per function)
- Parameter validation tests
- Response transformation tests
- Edge cases (empty responses, malformed data)

**For Utilities**:
- Happy path tests (1-2 per function)
- Edge cases (empty input, null, undefined)
- Boundary conditions
- Type checking (if applicable)

#### Step 3.2: Generate Mock Setup

Based on target file imports and patterns learned:

```typescript
// Mocks BEFORE imports
{{#if usesAPI}}
jest.mock('{{apiModulePath}}', () => ({
  {{apiFunction}}: jest.fn()
}));
const mock{{apiFunction}} = jest.fn();
{{/if}}

{{#if usesRouter}}
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));
{{/if}}

{{#if usesUtils}}
jest.mock('{{utilPath}}', () => ({
  {{utilFunction}}: jest.fn()
}));
{{/if}}

// THEN imports
import {{componentName}} from '{{componentPath}}';
```

#### Step 3.3: Generate Fixtures

Create rich, typed test data based on the component's types:

```typescript
const mock{{TypeName}}: {{TypeName}} = {
  // Extract from component's type definitions
  // Create realistic data
  // Include edge case variations
};

{{#if needsVariations}}
const mock{{TypeName}}Variation2: {{TypeName}} = {
  // Different state for different test scenarios
};
{{/if}}
```

#### Step 3.4: Generate Helper Functions

If component uses Redux:
```typescript
const createTestStore = (preloadedState = {}) => {
  return configureStore({
    reducer: { {{sliceName}}: {{reducer}} },
    preloadedState: { {{sliceName}}: preloadedState }
  });
};
```

If component needs special wrapper:
```typescript
const renderWithProviders = (component: ReactElement) => {
  const store = createTestStore();
  return render(
    <Provider store={store}>
      <BrowserRouter>
        {component}
      </BrowserRouter>
    </Provider>
  );
};
```

#### Step 3.5: Generate Test Suites

Organize tests by scenario (from pattern library):

```typescript
describe('{{ComponentName}}', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<{{ComponentName}} {...defaultProps} />);
      expect(container).toBeInTheDocument();
    });

    // Generate 3-5 more rendering tests based on component structure
  });

  describe('User Interactions', () => {
    it('should handle {{action}} event', () => {
      const mock{{Handler}} = jest.fn();
      render(<{{ComponentName}} on{{Action}}={mock{{Handler}}} />);

      fireEvent.click(screen.getByText('{{buttonText}}'));
      expect(mock{{Handler}}).toHaveBeenCalled();
    });

    // Generate more interaction tests based on component props and handlers
  });

  {{#if usesRedux}}
  describe('Redux Integration', () => {
    it('should render with initial state', () => {
      const store = createTestStore({{initialState}});
      render(
        <Provider store={store}>
          <{{ComponentName}} />
        </Provider>
      );
      expect(screen.getByText('{{expectedText}}')).toBeInTheDocument();
    });

    // Generate more Redux tests
  });
  {{/if}}

  describe('Edge Cases', () => {
    it('should handle empty data', () => {
      render(<{{ComponentName}} data={[]} />);
      expect(screen.getByText('{{emptyMessage}}')).toBeInTheDocument();
    });

    it('should handle null values', () => {
      render(<{{ComponentName}} value={null} />);
      expect(screen.getByText('N/A')).toBeInTheDocument();
    });

    // Generate more edge case tests
  });
});
```

#### Step 3.6: Adjust for Project Conventions

Ensure generated tests match project patterns:
- Use same testing library utilities (screen.getByText vs getByText)
- Match beforeEach/afterEach patterns
- Use same mock cleanup approach
- Follow same naming conventions
- Use same assertion library (expect vs should)

### Phase 4: Validation and Iteration

Run tests and verify they work correctly.

#### Step 4.1: Write Test File

```bash
# Write to appropriate test directory following project structure
# src/pages/Component.tsx → tests/pages/Component.test.tsx
```

Actions:
1. Determine test file path from source file path
2. Create test directory if needed
3. Write generated test file using Write tool

#### Step 4.2: Run Tests

```bash
npm test -- <test-file-path>
```

Actions:
1. Run the specific test file
2. Capture output (pass/fail, error messages)
3. Analyze results

#### Step 4.3: Fix Common Issues

If tests fail, analyze errors and fix:

**Missing Mocks**:
- Error: "Cannot find module X"
- Fix: Add jest.mock('X')

**Import Errors**:
- Error: "Module not found: Can't resolve"
- Fix: Adjust import paths, check module aliases

**Type Errors**:
- Error: "Type X is not assignable to type Y"
- Fix: Adjust mock types to match expected types

**Async Errors**:
- Error: "Warning: An update to Component inside a test was not wrapped in act"
- Fix: Add await waitFor() or use async/await

**Missing Test Environment**:
- Error: "ReferenceError: document is not defined"
- Fix: Ensure jest.config.js has testEnvironment: 'jsdom'

Auto-fix strategy:
1. Read error message
2. Identify issue type
3. Apply fix based on patterns
4. Re-run test
5. Repeat up to 3 times

#### Step 4.4: Verify Coverage Improvement

```bash
npm test -- --coverage --testPathPattern=<test-file-name>
```

Actions:
1. Run coverage for the specific test
2. Read updated coverage for target source file
3. Calculate improvement:
   - Before: X% coverage
   - After: Y% coverage
   - Improvement: +Z%
4. Check if target (85%) reached

#### Step 4.5: Iterate if Needed

If coverage < 85%:
1. Identify uncovered lines/branches from coverage report
2. Analyze what's missing:
   - Untested error handlers?
   - Missing edge cases?
   - Uncovered conditional branches?
3. Generate additional tests targeting gaps
4. Add to existing test file
5. Re-run validation

### Phase 5: Learning & Improvement

Learn from both successes AND failures to improve future test generations.

#### Step 5.1: Log Test Generation Result

**Record in lessons-learned.md** (append to "Failure Tracking Log" section):

```markdown
### Test Generation: {{YYYY-MM-DD}}

**File**: {{source-file-path}}
**Generated Test**: {{test-file-path}}
**Template Used**: {{template-name}}
**Patterns Applied**: {{pattern-list}}
**Result**: {{SUCCESS/FAILURE}}

{{#if SUCCESS}}
**Tests**: {{num-tests}} tests generated
**Pass Rate**: {{passed}}/{{total}} ({{percentage}}%)
**Coverage Before**: {{before}}%
**Coverage After**: {{after}}%
**Coverage Gain**: +{{gain}}%
**Time Taken**: {{seconds}}s

**What Worked**:
- {{successful-pattern-1}}
- {{successful-pattern-2}}

**Notes**: {{any-observations}}
{{/if}}

{{#if FAILURE}}
**Error**: {{error-message}}
**Cause**: {{root-cause}}
**Attempted Fixes**: {{fix-attempts}}
**Final Solution**: {{solution}}

**Lesson Learned**: {{what-to-avoid-next-time}}

**Pattern Updated**: {{yes/no}} - {{which-pattern}}
{{/if}}

---
```

#### Step 5.2: Update Pattern Effectiveness (If Success)

If tests pass and coverage >85%:

1. **Update pattern-library.md**:
   - Increment usage count for patterns used
   - Update success rate statistics
   - Add new pattern if unique approach discovered

2. **Update cross-repo-learning.md**:
   - Add to "Pattern Effectiveness Across Repos" table
   - Update coverage comparison metrics
   - Note if pattern works better in this repo vs others

3. **Extract New Patterns** (if unique):
   ```markdown
   ## Pattern N: {{PatternName}}

   **Learned from**: {{TestFileName}} ({{CoveragePercent}}% coverage)
   **Use case**: {{WhenToUse}}
   **Project**: {{ProjectName}}
   **Success rate**: {{SuccessRate}}% ({{Successes}}/{{Attempts}})

   ```typescript
   {{PatternCode}}
   ```

   **Why it works**: {{Explanation}}
   **Coverage impact**: +{{AvgCoverageGain}}% average
   ```

#### Step 5.3: Update Failure Knowledge (If Failure)

If tests fail repeatedly:

1. **Update lessons-learned.md**:
   - Add to "Common Failures and Solutions" section
   - Document the mistake pattern
   - Provide fix for future runs

2. **Flag problematic features** in skill-health-tracking.md:
   - If a pattern fails >30% of the time, flag it for review
   - If a template causes issues, document in skill health

3. **Update anti-patterns**:
   ```markdown
   ## Anti-Pattern: {{ProblemName}}

   **Mistake**: {{What-Was-Done-Wrong}}
   ```typescript
   // ❌ WRONG
   {{BadCode}}
   ```

   **Why it fails**: {{Explanation}}

   **Solution**: {{How-To-Fix}}
   ```typescript
   // ✅ CORRECT
   {{GoodCode}}
   ```

   **Learned from**: {{FailureCase}}
   **Frequency**: {{HowOften}}
   **Impact**: {{Severity}}
   ```

#### Step 5.4: Cross-Repo Pattern Diffusion

If pattern proves successful in current repo:

1. **Check if pattern exists in other repos** (from repo-references.json)
2. **Compare effectiveness** across repos
3. **Update cross-repo-learning.md** with comparison:
   ```markdown
   ### Pattern: {{PatternName}}

   | Repo | Success Rate | Avg Coverage | Usage Count | Status |
   |------|--------------|--------------|-------------|--------|
   | {{repo1}} | {{rate1}}% | {{cov1}}% | {{count1}} | ✅ Best |
   | {{repo2}} | {{rate2}}% | {{cov2}}% | {{count2}} | ⚠️ Good |

   **Recommendation**: Use {{repo1}} approach as standard
   ```

#### Step 5.5: Skill Health Check

After each test generation, check skill health:

1. **Update usage statistics** in skill-health-tracking.md:
   - Increment usage count for templates, patterns, scripts
   - Track success rates
   - Monitor feature effectiveness

2. **Flag underperforming features**:
   - If pattern used <10 times but failed >30%, flag for review
   - If template causes issues repeatedly, flag for improvement
   - If script fails often, flag for fixing

3. **Auto-flag for removal** (agent decision):
   ```markdown
   ### Flag #{{N}}: {{FeatureName}}

   **Date**: {{Date}}
   **Flagged By**: Agent (automated check)
   **Severity**: {{High/Medium/Low}}
   **Reason**: {{Why}}
   **Evidence**:
   - Success rate: {{rate}}% (below 50% threshold)
   - Usage: {{count}} times ({{percentage}}% of total)
   - Impact: {{negative-impact}}

   **Recommendation**: {{Remove/Fix/Simplify}}
   **Status**: 🟡 Pending Review
   ```

#### Step 5.6: Update Repo References (If Exceptional Success)

If test was exceptionally successful (>90% coverage, first-try pass, <3 min):

1. **Add to repo-references.json** as a reference test:
   ```json
   {
     "referenceTests": [
       "{{existing-tests}}",
       "{{new-test-file}}"  // Added
     ]
   }
   ```

2. **Document why it was successful** in cross-repo-learning.md:
   ```markdown
   **Pattern**: {{PatternUsed}}
   **Proven In**: {{CurrentRepo}} ({{FilesTested}} files, +{{AvgCoverage}}% average)
   **Suggested To**: {{OtherRepos}}
   **Adoption Status**: {{Status}}
   ```

#### Step 5.7: Performance Logging & Summary

**⏱️ END TIMER** - Calculate total time

**If tracking mode = "full" OR "lightweight"**:

1. **Calculate timings**:
   ```javascript
   const totalTime = (Date.now() - timings.start) / 1000; // seconds
   const breakdown = {
     loadLearningFiles: timings.phases.load_learning || 0,
     readReferenceTests: timings.phases.read_tests || 0,
     patternExtraction: timings.phases.extract_patterns || 0,
     coverageAnalysis: timings.phases.coverage || 0,
     testGeneration: timings.phases.generate || 0,
     testValidation: timings.phases.validate || 0,
     updateLearning: timings.phases.update || 0
   };

   // Find bottlenecks
   const slowest = Object.entries(breakdown)
     .sort((a, b) => b[1] - a[1])[0];
   ```

2. **Determine performance rating**:
   ```javascript
   const rating = totalTime < 120 ? '✅ Fast' :
                  totalTime < 300 ? '⚠️ Acceptable' :
                  '❌ Slow';
   ```

3. **Append to performance-log.md**:

   **Full Mode Log**:
   ```markdown
   ### Run #{{run_count}}: {{timestamp}}

   **Mode**: FULL
   **File**: {{target_file}}
   **Operation**: /test-coverage {{operation}}

   **Detailed Timings**:
   - ⏱️ Load learning files: {{load_time}} s
     - lessons-learned.md: {{lessons_time}} s
     - cross-repo-learning.md: {{cross_repo_time}} s
     - skill-health-tracking.md: {{health_time}} s
     - repo-references.json: {{config_time}} s
   - ⏱️ Read reference tests: {{read_tests_time}} s
     - ClaimInfo.test.tsx: {{claim_info_time}} s
     - NavTabs.test.tsx: {{nav_tabs_time}} s
     - adminAPI.test.ts: {{admin_api_time}} s
   - ⏱️ Pattern extraction: {{extract_time}} s
   - ⏱️ Analyze coverage (npm test): {{coverage_time}} s ← Usually slowest
   - ⏱️ Generate test file: {{generate_time}} s
   - ⏱️ Validate test (npm test): {{validate_time}} s ← Usually second slowest
   - ⏱️ Update learning files: {{update_time}} s

   **Total**: {{total_time}} seconds ({{total_minutes}} minutes)

   **Performance**: {{rating}}

   **Bottlenecks**:
   - Slowest operation: {{slowest_op}} ({{slowest_time}} s, {{slowest_pct}}% of total)
   - Second slowest: {{second_slowest_op}} ({{second_time}} s, {{second_pct}}% of total)

   **Test Results**:
   - Tests generated: {{tests_count}}
   - Tests passed: {{passed}}/{{total}}
   - Coverage: {{before}}% → {{after}}% (+{{gain}}%)

   **Notes**:
   {{#if slow_operations}}
   - Slow operations detected: {{slow_operations}}
   {{/if}}
   {{#if errors}}
   - Errors encountered: {{errors}}
   {{/if}}

   ---
   ```

   **Lightweight Mode Log**:
   ```markdown
   ### Run #{{run_count}}: {{timestamp}}

   **Mode**: LIGHTWEIGHT
   **File**: {{target_file}}
   **Operation**: /test-coverage {{operation}}

   **Key Timings** (slow operations only):
   - ⏱️ Analyze coverage (npm test): {{coverage_time}} s
   - ⏱️ Validate test (npm test): {{validate_time}} s
   - ⏱️ Total end-to-end: {{total_time}} s ({{total_minutes}} min)

   **Performance**: {{rating}}

   **Test Results**:
   - Tests: {{tests_count}} generated, {{passed}} passed
   - Coverage: {{before}}% → {{after}}% (+{{gain}}%)

   ---
   ```

4. **Show user output** (both modes):

   **Full Mode Output**:
   ```
   ⏱️  Performance Report (FULL tracking)
   ════════════════════════════════════════
   Load learning files:     {{load_time}}s
   Read reference tests:    {{read_tests_time}}s
   Pattern extraction:      {{extract_time}}s
   Coverage analysis:       {{coverage_time}}s  ← Bottleneck
   Test generation:         {{generate_time}}s
   Test validation:         {{validate_time}}s  ← Bottleneck
   Update learning:         {{update_time}}s
   ────────────────────────────────────────
   Total:                   {{total_time}}s ({{total_minutes}} min)
   Rating:                  {{rating}}

   📝 Logged to: ~/.claude/skills/test-coverage/patterns/performance-log.md

   ⚠️  Tip: Switch to 'lightweight' mode after 20 runs to reduce overhead
   ```

   **Lightweight Mode Output**:
   ```
   ⏱️  Performance Report (LIGHTWEIGHT)
   ════════════════════════════════════════
   Coverage analysis:       {{coverage_time}}s
   Test validation:         {{validate_time}}s
   Total:                   {{total_time}}s ({{total_minutes}} min)
   Rating:                  {{rating}}
   ```

#### Step 5.8: Continuous Learning Summary

At the end of each test generation, output learning summary:

```
📚 Learning Update
==================
✅ Patterns Used: {{pattern-list}}
{{#if SUCCESS}}
✅ Success: Tests passed, coverage {{before}}% → {{after}}%
✅ Updated: pattern-library.md (success count++)
{{/if}}
{{#if FAILURE}}
❌ Failure: {{error}}
📝 Logged: lessons-learned.md (added failure case)
🚩 Flagged: {{feature}} for review ({{reason}})
{{/if}}
📊 Skill Health: {{health-score}}
🔄 Cross-Repo: Compared with {{num-repos}} repos
⏱️  Performance: {{rating}} - {{total_time}}s total
```

## Agentic Decision Making

This skill makes intelligent decisions without user input:

### File Type Detection

Analyze source file content:
- Contains `export default function` + JSX → **React Component**
- Contains `createSlice` from `@reduxjs/toolkit` → **Redux Slice**
- Contains `axios` or `fetch` calls → **API Service**
- Contains only exported functions, no JSX → **Utility Module**
- Contains `describe` and `it` → **Already a test file** (skip)

### Test Quantity Calculation

Based on file complexity:
- **Lines of code**:
  - <50 lines → 5-10 tests
  - 50-150 lines → 15-30 tests
  - 150-300 lines → 30-50 tests
  - >300 lines → 50-80 tests

- **Complexity factors** (add tests):
  - +5 tests per useEffect
  - +3 tests per event handler
  - +5 tests per API call
  - +8 tests if Redux connected
  - +3 tests per conditional render
  - +2 tests per prop

### Pattern Selection Logic

```
if (isComponent && usesRedux && usesRouter) {
  template = 'component-test.template.ts'
  patterns = [createTestStore, mockRouter, richFixtures, edgeCases]
} else if (isApiService) {
  template = 'api-test.template.ts'
  patterns = [mockAxios, successErrorPaths, paramValidation]
} else if (isUtility) {
  template = 'util-test.template.ts'
  patterns = [pureFunction, edgeCases, boundaryConditions]
}
```

### Priority Ranking

Files to test, ordered by priority:
1. **0% coverage** AND (**pages/** OR **api/** OR **state/**)
2. **<25% coverage** AND **(critical business logic)**
3. **<50% coverage**
4. **50-85% coverage** (to reach threshold)

## Multi-Repo Learning

### Repo Configuration

Read `patterns/repo-references.json`:
```json
{
  "repos": [
    {
      "name": "current-project",
      "path": "/path/to/current/project",
      "framework": "jest",
      "referenceTests": [
        "tests/ComponentA.test.tsx",
        "tests/ComponentB.test.tsx"
      ]
    }
  ]
}
```

### Cross-Repo Pattern Extraction

For each configured repo:
1. Navigate to repo path
2. Run coverage analysis (if needed)
3. Read reference test files
4. Extract patterns and add to pattern library with source attribution
5. Use patterns when generating tests for current project

### Pattern Attribution

Always track where patterns come from:
```markdown
**Learned from**: NavTabs.test.tsx (payment-adminpage-nspay)
**Also seen in**: ComponentX.test.tsx (other-project)
```

## Error Handling

### Common Errors and Recovery

**Error: No package.json found**
- Recovery: Ask user if this is an NPM project
- Alternative: Check for pom.xml (Maven support in future)

**Error: Jest not configured**
- Recovery: Suggest installing Jest
- Provide: npm install --save-dev jest ts-jest @types/jest

**Error: Coverage command fails**
- Recovery: Check package.json scripts
- Suggest: Add "test": "jest --coverage"

**Error: Cannot find high-coverage tests**
- Recovery: Use generic templates
- Learn: As user creates tests, build pattern library

**Error: Generated tests don't pass**
- Recovery: Analyze error messages
- Fix: Apply common fixes (mocks, imports, types)
- Retry: Up to 3 iterations
- Fallback: Generate simpler tests, ask user for help

## Output Format

### Analysis Mode Output

```
Coverage Analysis
=================

Overall Coverage: 50.08%
Target: 85%
Gap: -34.92%

Files Below Threshold (ordered by priority):

🔴 CRITICAL (0% coverage):
  1. src/pages/DetailPage/DetailPage.tsx (0% - 41 functions)
  2. src/pages/DetailPage/DetailPageAppeal.tsx (0% - 42 functions)
  3. src/routes/routes.tsx (0% - 1 function)

🟡 LOW (<50% coverage):
  4. src/components/shared/Tasklist/TasklistTable.tsx (37.5% - 32 functions)
  5. src/state/detailSlice.ts (31.88% - 22 functions)
  6. src/utils/AdminUtils.ts (42.64% - 8 functions)

📊 High-Coverage Examples Found:
  - tests/pages/DetailPage/ClaimInfo.test.tsx (96.86%)
  - tests/components/shared/NavTabs.test.tsx (100%)
  - tests/api/adminAPI.test.ts (75%)

Recommendation: Start with src/pages/DetailPage/DetailPage.tsx
```

### Generation Mode Output

```
Test Generation for: src/pages/DetailPage/DetailPage.tsx
=========================================================

📋 Analysis:
  File Type: React Component (Page)
  Lines of Code: 139
  Dependencies: Redux, React Router, API calls
  Current Coverage: 14.38%
  Target Coverage: 85%

🎯 Strategy:
  Template: component-test.template.ts
  Patterns: createTestStore (from NavTabs.test.tsx)
            API mocking (from adminAPI.test.ts)
            Rich fixtures (from ClaimInfo.test.tsx)
  Estimated Tests: 35-45 tests
  Expected Coverage: 85%+

📝 Test Plan:
  - Rendering (5 tests)
  - Redux Integration (8 tests)
  - User Interactions (10 tests)
  - API Calls (7 tests)
  - Error Handling (6 tests)
  - Edge Cases (9 tests)
  Total: 45 tests

✅ Generated: tests/pages/DetailPage/DetailPage.test.tsx (487 lines)

🧪 Running Tests...
  PASS tests/pages/DetailPage/DetailPage.test.tsx
    ✓ All 45 tests passed

📊 Coverage Results:
  Lines: 14.38% → 87.5% (+73.12%)
  Functions: 0% → 85.4% (+85.4%)
  Branches: 0% → 82.3% (+82.3%)
  Statements: 13.33% → 86.1% (+72.77%)

🎉 Success! Target coverage (85%) achieved.
```

## Examples

### Example 1: Analyze Coverage

User: `/test-coverage analyze`

Skill:
1. Runs `npm test -- --coverage --coverageReporters=json-summary`
2. Reads `coverage/coverage-summary.json`
3. Identifies gaps
4. Outputs analysis (as shown above)

### Example 2: Generate Tests for Specific File

User: `/test-coverage src/components/Sidebar.tsx`

Skill:
1. Reads Sidebar.tsx
2. Identifies: React component, uses navigation
3. Finds similar tests: NavTabs.test.tsx (has navigation pattern)
4. Generates test with navigation mocking
5. Writes tests/components/Sidebar.test.tsx
6. Runs tests
7. Verifies coverage improved from 61.53% to 88%
8. Reports success

### Example 3: Interactive Mode

User: `/test-coverage`

Skill:
1. Runs coverage analysis
2. Shows top 10 files needing tests
3. Asks: "Which file would you like to test? (or type 'all' for batch)"
4. User selects: "1"
5. Generates tests for selected file
6. Repeats if user wants more

### Example 4: Improve Existing Test

User: `/test-coverage improve tests/api/ApiService.test.ts`

Skill:
1. Reads existing test file
2. Runs coverage for ApiService.ts
3. Identifies: Currently 75% coverage, missing error path tests
4. Generates additional tests for error cases
5. Appends to existing test file
6. Runs tests
7. Verifies coverage improved to 89%

## Success Metrics

The skill aims for:
- **>70% first-try success rate**: Generated tests pass without manual fixes
- **85%+ coverage**: Target file reaches coverage threshold
- **100% convention adherence**: Tests follow project patterns
- **<5 minute generation**: From invocation to working tests
- **Pattern library growth**: Learn 1-2 new patterns per 10 test generations

## Integration with Claude Code

This skill uses standard Claude Code tools:
- **Read**: Source files, config, coverage reports, existing tests
- **Write**: Generated test files
- **Bash**: npm test, coverage analysis
- **Grep**: Find patterns in test files
- **Glob**: Discover test files and source files

No special tools or permissions needed beyond standard file operations and npm test execution.

## Future Enhancements

### Planned Features
1. **Maven/Java Support**: Extend to JUnit + Mockito projects
2. **Auto-Fix Tests**: Automatically fix failing tests using error analysis
3. **CI/CD Integration**: Run on pull requests, comment coverage changes
4. **Pattern Effectiveness Tracking**: Rank patterns by success rate
5. **Multi-File Integration Tests**: Generate tests that span multiple files
6. **Coverage Trend Analysis**: Track coverage improvements over time

### Extensibility
The skill is designed to be extended:
- Add new templates for other test frameworks
- Add new patterns as they're discovered
- Support other languages (Java, Python, Go)
- Add custom coverage thresholds per project

---

## Quick Start

1. Ensure Jest is configured in your NPM project
2. Have at least a few existing tests for pattern learning
3. Run `/test-coverage analyze` to see gaps
4. Run `/test-coverage <file-path>` to generate tests
5. Review and run generated tests
6. Iterate on low-coverage areas

For multi-repo learning, configure `patterns/repo-references.json` with paths to other projects.

Happy testing!
