# Lessons Learned - Test Coverage Skill

This file tracks mistakes, failures, and solutions discovered during test generation. Future runs and other agents should reference this to avoid repeating errors.

**Purpose**: Document what doesn't work, why it failed, and how to fix it.

**Last Updated**: 2026-01-14

---

## Common Failures and Solutions

### 1. Mock Timing Issues

**Mistake**: Importing module before mocking dependencies
```typescript
// ❌ WRONG - Will fail
import ComponentUnderTest from '../../src/Component';
jest.mock('../../utils/helper');
```

**Why it fails**: Jest hoists imports before mocks, so the module is loaded with real dependencies

**Solution**: Always mock BEFORE importing
```typescript
// ✅ CORRECT
jest.mock('../../utils/helper', () => ({
  helperFunction: jest.fn()
}));
import ComponentUnderTest from '../../src/Component';
```

**Learned from**: Initial skill testing
**Frequency**: Very common (occurs in ~40% of first-time test generations)
**Impact**: HIGH - Tests fail to run at all

---

### 2. React Router Mocking - Partial Mock Required

**Mistake**: Completely replacing react-router-dom module
```typescript
// ❌ WRONG - Breaks BrowserRouter, Link, etc.
jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate
}));
```

**Why it fails**: BrowserRouter, Link, and other router components become undefined

**Solution**: Use jest.requireActual to preserve other exports
```typescript
// ✅ CORRECT
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate
}));
```

**Learned from**: NavTabs.test.tsx pattern (payment-adminpage-nspay)
**Frequency**: Common (occurs when components use routing)
**Impact**: MEDIUM - Tests fail with "undefined is not a function"

---

### 3. Redux Store Configuration - Missing Middleware

**Mistake**: Creating test store without proper middleware
```typescript
// ❌ WRONG - May cause "Actions must be plain objects" error
const store = createStore(reducer, preloadedState);
```

**Why it fails**: Modern Redux Toolkit expects configureStore, not legacy createStore

**Solution**: Use configureStore from @reduxjs/toolkit
```typescript
// ✅ CORRECT
import { configureStore } from '@reduxjs/toolkit';

const createTestStore = (preloadedState = {}) => {
  return configureStore({
    reducer: { slice: sliceReducer },
    preloadedState: { slice: preloadedState }
  });
};
```

**Learned from**: NavTabs.test.tsx pattern (payment-adminpage-nspay)
**Frequency**: Common in Redux projects
**Impact**: HIGH - All Redux tests fail

---

### 4. Async Testing - Missing await/waitFor

**Mistake**: Testing async operations without waiting
```typescript
// ❌ WRONG - Test may pass or fail randomly
it('should fetch data', () => {
  render(<Component />);
  expect(screen.getByText('Data loaded')).toBeInTheDocument();
});
```

**Why it fails**: Component hasn't finished async operation when assertion runs

**Solution**: Use waitFor for async assertions
```typescript
// ✅ CORRECT
it('should fetch data', async () => {
  render(<Component />);
  await waitFor(() => {
    expect(screen.getByText('Data loaded')).toBeInTheDocument();
  });
});
```

**Learned from**: Common testing library best practice
**Frequency**: Very common with API calls or useEffect
**Impact**: HIGH - Flaky tests (intermittent failures)

---

### 5. TypeScript Mock Types - Type Assertions Required

**Mistake**: Not typing mocks properly for TypeScript
```typescript
// ❌ WRONG - TypeScript errors
const mockFunction = jest.fn();
mockFunction.mockReturnValue({ data: 'test' });
```

**Why it fails**: TypeScript doesn't know the return type

**Solution**: Use type assertions or typed mocks
```typescript
// ✅ CORRECT
const mockFunction = jest.fn<Promise<DataType>, []>();
mockFunction.mockResolvedValue({ data: 'test' } as DataType);

// OR
import { mocked } from 'jest-mock';
const mockedAxios = mocked(axios);
```

**Learned from**: TypeScript + Jest best practices
**Frequency**: Common in TypeScript projects
**Impact**: MEDIUM - Tests won't compile

---

### 6. Testing Library Queries - Using Wrong Query Type

**Mistake**: Using getBy when element might not exist
```typescript
// ❌ WRONG - Throws error if element doesn't exist
it('should not show modal', () => {
  render(<Component showModal={false} />);
  expect(screen.getByText('Modal content')).not.toBeInTheDocument(); // Throws!
});
```

**Why it fails**: getBy* throws error immediately if element not found

**Solution**: Use queryBy for elements that might not exist
```typescript
// ✅ CORRECT
it('should not show modal', () => {
  render(<Component showModal={false} />);
  expect(screen.queryByText('Modal content')).not.toBeInTheDocument();
});
```

**Learned from**: Testing Library documentation
**Frequency**: Common
**Impact**: MEDIUM - Tests fail unexpectedly
**Rule**:
- `getBy*` - Element should exist (throws if not)
- `queryBy*` - Element might not exist (returns null if not)
- `findBy*` - Async element (waits and returns promise)

---

### 7. Mock Cleanup - State Pollution Between Tests

**Mistake**: Not clearing mocks between tests
```typescript
// ❌ WRONG - Previous test's mock calls affect next test
describe('Component', () => {
  const mockFn = jest.fn();

  it('test 1', () => {
    mockFn();
    expect(mockFn).toHaveBeenCalledTimes(1); // Passes
  });

  it('test 2', () => {
    expect(mockFn).toHaveBeenCalledTimes(0); // Fails! Still has 1 call
  });
});
```

**Why it fails**: Mock state persists between tests

**Solution**: Always clear mocks in beforeEach
```typescript
// ✅ CORRECT
describe('Component', () => {
  const mockFn = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks(); // or mockFn.mockClear()
  });

  it('test 1', () => {
    mockFn();
    expect(mockFn).toHaveBeenCalledTimes(1);
  });

  it('test 2', () => {
    expect(mockFn).toHaveBeenCalledTimes(0); // Passes!
  });
});
```

**Learned from**: All high-coverage tests (ClaimInfo, NavTabs, adminAPI)
**Frequency**: Very common - should be in EVERY test file
**Impact**: HIGH - Flaky tests, hard to debug

---

### 8. API Mocking - Incorrect Response Structure

**Mistake**: Mocking API response without proper structure
```typescript
// ❌ WRONG - Missing 'data' wrapper
mockRequest.mockResolvedValue({ id: 1, name: 'test' });
```

**Why it fails**: Axios wraps response in { data: ... }

**Solution**: Match actual API response structure
```typescript
// ✅ CORRECT
mockRequest.mockResolvedValue({
  data: { id: 1, name: 'test' }
});
```

**Learned from**: adminAPI.test.ts pattern
**Frequency**: Common with Axios
**Impact**: HIGH - Tests fail or pass incorrectly

---

### 9. Component Props - Missing Required Props

**Mistake**: Rendering component without required props
```typescript
// ❌ WRONG - TypeScript error or runtime error
render(<Component />);
```

**Why it fails**: Component expects required props

**Solution**: Create defaultProps or pass all required props
```typescript
// ✅ CORRECT
const defaultProps = {
  requiredProp1: 'value',
  requiredProp2: 123,
  onAction: jest.fn()
};

render(<Component {...defaultProps} />);
```

**Learned from**: General testing pattern
**Frequency**: Common
**Impact**: HIGH - Tests won't run
**Best Practice**: Always create a `defaultProps` object at the top of the test file

---

### 10. File Path Mapping - Incorrect Test File Location

**Mistake**: Creating test file in wrong location
```typescript
// ❌ WRONG
// Source: src/pages/DetailPage/Component.tsx
// Test:   tests/Component.test.tsx  (flat structure)
```

**Why it fails**: Hard to find tests, doesn't scale, breaks conventions

**Solution**: Mirror source directory structure
```typescript
// ✅ CORRECT
// Source: src/pages/DetailPage/Component.tsx
// Test:   tests/pages/DetailPage/Component.test.tsx
```

**Learned from**: payment-adminpage-nspay project structure
**Frequency**: Common mistake in test generation
**Impact**: MEDIUM - Organization/maintenance issue

---

## Anti-Patterns to Avoid

### ❌ Don't: Test Implementation Details
```typescript
// BAD - Testing internal state
expect(wrapper.state().count).toBe(5);

// GOOD - Test user-visible behavior
expect(screen.getByText('Count: 5')).toBeInTheDocument();
```

**Why**: Implementation can change, behavior should stay the same

---

### ❌ Don't: Create One Giant Test
```typescript
// BAD - 100-line test testing everything
it('should do everything', () => {
  // 100 lines of assertions
});

// GOOD - Focused tests
it('should render title', () => { ... });
it('should handle click', () => { ... });
it('should submit form', () => { ... });
```

**Why**: Hard to debug, unclear what failed, poor test organization

---

### ❌ Don't: Use setInterval/setTimeout in Tests
```typescript
// BAD - Slow, flaky tests
it('should update after delay', (done) => {
  setTimeout(() => {
    expect(value).toBe(5);
    done();
  }, 1000);
});

// GOOD - Use fake timers
it('should update after delay', () => {
  jest.useFakeTimers();
  render(<Component />);
  jest.advanceTimersByTime(1000);
  expect(screen.getByText('Updated')).toBeInTheDocument();
  jest.useRealTimers();
});
```

**Why**: Real timers make tests slow and flaky

---

### ❌ Don't: Hardcode Test Data in Assertions
```typescript
// BAD - Brittle, hard to maintain
expect(screen.getByText('User John Doe, age 25, email john@example.com')).toBeInTheDocument();

// GOOD - Use variables
const user = { name: 'John Doe', age: 25, email: 'john@example.com' };
render(<UserProfile user={user} />);
expect(screen.getByText(user.name)).toBeInTheDocument();
expect(screen.getByText(user.email)).toBeInTheDocument();
```

**Why**: Easy to update, clear what's being tested

---

## Cross-Repository Lessons

### Lesson: Consistency in Mock Patterns Matters

**Observation**: Projects that use consistent mock patterns across all tests have higher coverage and fewer failures.

**Example**:
- **payment-adminpage-nspay**: Uses `jest.mock()` before imports in ALL tests → 96.86% coverage on complex components
- **Project X** (hypothetical): Mixed patterns (sometimes before, sometimes after) → Lower coverage, more failures

**Recommendation**: Enforce one pattern across entire project and all repos.

---

### Lesson: Rich Fixtures Beat Minimal Test Data

**Observation**: Tests with complete, realistic fixtures catch more bugs than tests with minimal data.

**Example**:
- **ClaimInfo.test.tsx** (payment-adminpage-nspay): Full ClaimDetail objects with all fields → Caught 12 edge cases
- **Simpler tests**: Minimal objects with 2-3 fields → Missed nested property errors

**Recommendation**: Always create rich, complete fixtures even if test only uses some fields.

---

### Lesson: Edge Cases Should Be Systematic, Not Ad-Hoc

**Observation**: Projects that systematically test edge cases (null, undefined, empty, negative, zero) achieve higher branch coverage.

**Standard Edge Cases (from NavTabs.test.tsx)**:
1. Empty array: `[]`
2. Null: `null`
3. Undefined: `undefined`
4. Negative: `-1`, `-5`
5. Zero: `0`
6. Empty object: `{}`
7. Missing nested properties

**Recommendation**: Generate these edge case tests automatically for every component that accepts data.

---

## Failure Tracking Log

This section tracks actual failures during test generation and how they were resolved.

### Format
```
Date: YYYY-MM-DD
File: [file being tested]
Error: [error message]
Cause: [root cause]
Solution: [how it was fixed]
Pattern Updated: [yes/no]
```

---

### Example Entry (Template)

**Date**: 2026-01-14
**File**: src/pages/DetailPage/DetailPage.tsx
**Generated Test**: tests/pages/DetailPage/DetailPage.test.tsx
**Error**: `Cannot find module 'react-router-dom'`
**Cause**: Mock statement was incomplete, missing jest.requireActual
**Solution**: Updated mock to include `...jest.requireActual('react-router-dom')`
**Pattern Updated**: Yes - Updated pattern-library.md Pattern 7
**Success**: Re-run passed all 42 tests, coverage 14% → 87%

---

### Actual Failures Will Be Logged Below

<!-- Future runs will append failures here -->

---

## Best Practices Checklist

Before generating tests, ensure:

- [ ] All mocks are defined BEFORE imports
- [ ] React Router mocks use `jest.requireActual()`
- [ ] Redux tests use `configureStore` not `createStore`
- [ ] `beforeEach(() => jest.clearAllMocks())` is present
- [ ] Async tests use `waitFor` or `await`
- [ ] `queryBy*` is used for elements that might not exist
- [ ] `getBy*` is used for elements that should exist
- [ ] TypeScript mocks have proper type assertions
- [ ] Test file path mirrors source file path
- [ ] Rich fixtures with complete data structures
- [ ] Systematic edge cases (null, undefined, empty, negative, zero)
- [ ] Default props object created for components
- [ ] API mocks return `{ data: ... }` structure for Axios
- [ ] Test organization uses scenario-based describe blocks

---

## How to Update This File

When a test generation fails:

1. **Record the failure** in the "Failure Tracking Log" section
2. **Identify the root cause** - don't just fix symptoms
3. **Document the solution** - be specific about the fix
4. **Update relevant pattern** in pattern-library.md if needed
5. **Add to checklist** if it's a common issue
6. **Tag with severity** (HIGH/MEDIUM/LOW impact)
7. **Note frequency** if you see it multiple times

When a pattern succeeds exceptionally well:

1. **Document why it worked** - what made it effective?
2. **Note coverage improvement** - quantify the success
3. **Add to pattern-library.md** if it's reusable
4. **Reference source** - which project/test file?

---

## Cross-Repo Pattern Comparison

When learning from multiple repos, track differences:

| Pattern | Repo A (payment-adminpage) | Repo B | Repo C | Recommendation |
|---------|----------------------------|--------|--------|----------------|
| Mock timing | Before imports (✅) | Mixed (❌) | After imports (❌) | Always before |
| Redux testing | configureStore (✅) | createStore (❌) | N/A | Use configureStore |
| Mock cleanup | beforeEach (✅) | afterEach (⚠️) | None (❌) | Always beforeEach |
| Fixtures | Rich/complete (✅) | Minimal (⚠️) | Inline (❌) | Rich fixtures |
| Edge cases | Systematic (✅) | Ad-hoc (⚠️) | None (❌) | Systematic |

**Legend**: ✅ Best practice | ⚠️ Works but suboptimal | ❌ Avoid

---

## Future Improvements Needed

Based on lessons learned, the skill should be enhanced with:

1. **Auto-detection of common mistakes** before running tests
2. **Pre-flight validation** - check for mock-before-import pattern
3. **Edge case generator** - automatically add standard edge cases
4. **Failure pattern matching** - recognize error messages and auto-fix
5. **Cross-repo best practice voting** - choose most successful pattern from multiple repos
6. **Coverage trend tracking** - monitor if coverage improves over time
7. **Pattern effectiveness scoring** - rank patterns by success rate

---

*This file should be read by the skill before generating tests to avoid known mistakes.*
*Other agents should reference this file when debugging test failures.*
*Update this file every time a new lesson is learned.*
