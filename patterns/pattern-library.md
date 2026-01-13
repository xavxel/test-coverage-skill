# Test Coverage Pattern Library

Auto-generated from high-coverage test analysis across NPM projects.
Last updated: 2026-01-14

This library contains proven test patterns that achieve 85%+ coverage. Each pattern includes:
- Source (which test file it was learned from)
- Use case (when to apply it)
- Code example
- Explanation of why it works

---

## Pattern 1: Rich Fixture with Multiple Variations

**Learned from**: `ClaimInfo.test.tsx` (96.86% coverage)
**Project**: payment-adminpage-nspay
**Use case**: Testing complex components that handle different data states or types

### Example

```typescript
const mockClaimDetailSelfEmployed: ClaimDetail = {
  claimId: 'C001',
  source: 'NEW',
  claimType: 'SELF_EMPLOYED',
  submission: {
    submissionOption: 'New Claim',
    occupation: 'SOLE PROPRIETOR',
    dateOfCommencement: '2024-01-01T00:00:00Z',
    claimOption: 'Average Income',
    companyName: 'Test Company',
    tradeIncome: 5000,
    // ... full realistic data structure
  },
  trainingStartDate: '2024-02-01T00:00:00Z',
  trainingEndDate: '2024-02-10T00:00:00Z',
} as ClaimDetail;

const mockClaimDetailEmployed: ClaimDetail = {
  claimId: 'C002',
  source: 'IPS',
  claimType: 'EMPLOYED',
  submission: {
    applicableReasons: ['Change in salary'],
    formula: 'OW + AW',
  },
  ipsProposedDetails: {
    totalCivilianIncomeLoss: 3000,
    // ... different data structure
  },
  trainingStartDate: '2024-02-01T00:00:00Z',
  trainingEndDate: '2024-02-10T00:00:00Z',
} as ClaimDetail;
```

### Why it works
- **Covers multiple code paths**: Different data types/shapes trigger different rendering logic
- **Type-safe**: Using TypeScript types catches issues early
- **Realistic**: Complete data structures reveal integration issues
- **Reusable**: Variations can be used across multiple test cases

### When to use
- Components that render differently based on data type or state
- Complex domain objects with many fields
- Components with conditional rendering based on data properties
- When you need to test >5 different scenarios

---

## Pattern 2: Redux Testing with createTestStore Helper

**Learned from**: `NavTabs.test.tsx` (100% coverage)
**Project**: payment-adminpage-nspay
**Use case**: Testing Redux-connected components with controlled state

### Example

```typescript
import { configureStore } from '@reduxjs/toolkit';
import tasklistReducer from '../../../src/state/tasklistSlice';

const createTestStore = (overviewCount: any = {
  claimInbox: 10,
  pendingClarification: 5,
  resubmittedClaims: 3,
  sentToIntranet: 8,
}) => {
  return configureStore({
    reducer: {
      tasklist: tasklistReducer,
    },
    preloadedState: {
      tasklist: {
        error: null,
        isLoading: false,
        claims: [],
        totalSize: 0,
        overviewCount,
      },
    },
  });
};

// Usage in tests
describe('NavTabs', () => {
  let store: any;

  beforeEach(() => {
    store = createTestStore();
  });

  it('renders all tabs with counts', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <NavTabs active="claim-inbox" />
        </BrowserRouter>
      </Provider>
    );

    expect(screen.getByText('10')).toBeInTheDocument();
  });
});
```

### Why it works
- **Controlled state**: Start each test with known, predictable state
- **Isolated testing**: Each test gets fresh store, no state leakage
- **Flexible**: Easy to test different state configurations
- **Real Redux**: Uses actual reducer, catches integration issues

### When to use
- Any component that uses Redux hooks (useSelector, useDispatch)
- Components that read from Redux state
- Testing Redux state-driven rendering
- Testing actions that update Redux state

---

## Pattern 3: Mock Before Import

**Learned from**: `ClaimInfo.test.tsx`, `adminAPI.test.ts`
**Project**: payment-adminpage-nspay
**Use case**: All component and service tests that have dependencies

### Example

```typescript
// ❌ WRONG - Import first, then mock
import ComponentUnderTest from '../../src/Component';
jest.mock('../../utils/module');  // Too late!

// ✅ CORRECT - Mock BEFORE import
jest.mock('../../utils/AdminUtils', () => ({
  isSelfEmployed: jest.fn((claimDetail: any) =>
    claimDetail.claimType?.toUpperCase() === 'SELF_EMPLOYED'
  ),
}));

jest.mock('../../pages/DetailPage/ClaimInfoTextView', () => {
  return function ClaimInfoTextView({ value, formatter }: any) {
    return <span>{formatter ? formatter(value) : value}</span>;
  };
});

// NOW import the component under test
import ClaimInfo from '../../../src/pages/DetailPage/ClaimInfo';
```

### Why it works
- **Jest module resolution**: Jest needs mocks defined before it resolves the module
- **Import hoisting**: Imports are hoisted to top of file, mocks must be there first
- **Prevents errors**: Avoids "Cannot call jest.fn() on undefined" errors

### When to use
- **Always**: Every time you need to mock a dependency
- API services, utilities, other components, external libraries
- Any imported module that you want to control in tests

---

## Pattern 4: Scenario-Based Test Organization

**Learned from**: `ClaimInfo.test.tsx` (781 lines, 60+ tests)
**Project**: payment-adminpage-nspay
**Use case**: Complex components with multiple features and behaviors

### Example

```typescript
describe('ClaimInfo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render self-employed claim info', () => { ... });
    it('should render employed claim info with IPS values', () => { ... });
  });

  describe('MUP Layer Alert', () => {
    it('should display MUP layer 1 alert', () => { ... });
    it('should not display alert when awLayerInd is not set', () => { ... });
  });

  describe('Self-Employed Claims', () => {
    it('should display trade income', () => { ... });
    it('should show computed formula', () => { ... });
  });

  describe('Employed Claims', () => {
    it('should display ordinary wage', () => { ... });
    it('should display additional wage', () => { ... });
  });

  describe('Edge Cases', () => {
    it('should handle missing submission', () => { ... });
    it('should handle unknown employment type', () => { ... });
  });
});
```

### Why it works
- **Logical organization**: Related tests grouped together
- **Easy to navigate**: Clear test structure, easy to find specific tests
- **Coverage visibility**: Easy to see what scenarios are tested
- **Maintainable**: When adding features, obvious where new tests go

### When to use
- Components with >10 test cases
- Multiple distinct features or behaviors
- Different user scenarios or data types
- When you want clear test documentation

---

## Pattern 5: Comprehensive API Testing (Success + Error + Validation)

**Learned from**: `adminAPI.test.ts` (370 lines)
**Project**: payment-adminpage-nspay
**Use case**: API services and async functions

### Example

```typescript
jest.mock('../../src/api/ApiService', () => {
  return jest.fn().mockImplementation(() => ({
    request: mockRequest,
  }));
});

const mockRequest = jest.fn();

describe('getTasklistData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should call API with correct parameters', async () => {
    const mockData = { claims: [], totalSize: 0 };
    mockRequest.mockResolvedValue({ data: mockData });

    await getTasklistData('claim-inbox', 1, 10);

    expect(mockRequest).toHaveBeenCalledWith({
      method: 'GET',
      url: expect.stringContaining('/tasklist'),
      params: {
        stage: 'claim-inbox',
        page: 1,
        size: 10,
      },
    });
  });

  it('should handle successful response', async () => {
    const mockData = { claims: [{ id: '1' }], totalSize: 1 };
    mockRequest.mockResolvedValue({ data: mockData });

    const result = await getTasklistData('claim-inbox', 1, 10);

    expect(result).toEqual(mockData);
    expect(result.claims).toHaveLength(1);
  });

  it('should handle API errors', async () => {
    const errorMessage = 'Network Error';
    mockRequest.mockRejectedValue(new Error(errorMessage));

    await expect(
      getTasklistData('claim-inbox', 1, 10)
    ).rejects.toThrow(errorMessage);
  });

  it('should validate required parameters', async () => {
    await expect(getTasklistData()).rejects.toThrow();
  });

  it('should handle empty response', async () => {
    mockRequest.mockResolvedValue({ data: null });

    const result = await getTasklistData('claim-inbox', 1, 10);

    expect(result).toBeNull();
  });
});
```

### Why it works
- **Complete coverage**: Tests success, error, and edge cases
- **Real async behavior**: Uses mockResolvedValue/mockRejectedValue
- **Parameter validation**: Ensures function signature is correct
- **Response handling**: Tests data transformation and error handling

### When to use
- All API service functions
- Any async function that can fail
- Functions that call external services
- Data fetching/posting operations

---

## Pattern 6: Edge Case Coverage Strategy

**Learned from**: `NavTabs.test.tsx`, `ClaimInfo.test.tsx`
**Project**: payment-adminpage-nspay
**Use case**: Achieving 85%+ branch coverage

### Standard Edge Cases to Always Test

1. **Empty Collections**
   ```typescript
   it('should handle empty data', () => {
     render(<Component items={[]} />);
     expect(screen.getByText('No items')).toBeInTheDocument();
   });
   ```

2. **Null/Undefined Values**
   ```typescript
   it('should handle null values', () => {
     render(<Component value={null} />);
     expect(screen.queryByText('Value')).not.toBeInTheDocument();
   });

   it('should handle undefined values', () => {
     render(<Component value={undefined} />);
     expect(screen.getByText('N/A')).toBeInTheDocument();
   });
   ```

3. **Negative Numbers**
   ```typescript
   it('should display 0 when count is negative', () => {
     const store = createTestStore({
       claimInbox: -1,
       pendingClarification: -5,
     });

     render(
       <Provider store={store}>
         <NavTabs active="claim-inbox" />
       </Provider>
     );

     const counts = screen.getAllByText('0');
     expect(counts.length).toBeGreaterThanOrEqual(1);
   });
   ```

4. **Missing Nested Properties**
   ```typescript
   it('should handle missing overviewCount', () => {
     const store = createTestStore({});
     render(
       <Provider store={store}>
         <NavTabs active="claim-inbox" />
       </Provider>
     );

     const counts = screen.getAllByText('0');
     expect(counts.length).toBe(4);
   });
   ```

5. **Zero Values**
   ```typescript
   it('should handle zero values', () => {
     render(<Component count={0} amount={0} />);
     expect(screen.getByText('0')).toBeInTheDocument();
   });
   ```

6. **Boolean False**
   ```typescript
   it('should hide content when flag is false', () => {
     render(<Component showContent={false} />);
     expect(screen.queryByText('Content')).not.toBeInTheDocument();
   });
   ```

### Why it works
- **Branch coverage**: Each edge case typically covers 1-2 untested branches
- **Defensive programming**: Tests your component's error handling
- **User experience**: Ensures graceful degradation with bad data
- **Prevents crashes**: Catches null reference errors before production

### When to use
- Every component that accepts props
- Any function that processes input data
- Components that render conditionally
- When trying to reach 85%+ branch coverage

---

## Pattern 7: React Router Navigation Mocking

**Learned from**: `NavTabs.test.tsx`
**Project**: payment-adminpage-nspay
**Use case**: Components that use useNavigate or react-router hooks

### Example

```typescript
const mockNavigate = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('NavTabs', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('navigates when clicking inactive tab', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <NavTabs active="claim-inbox" />
        </BrowserRouter>
      </Provider>
    );

    fireEvent.click(screen.getByText('Pending Clarification'));
    expect(mockNavigate).toHaveBeenCalledWith('/pending-clarifications?tab=2');
  });

  it('does not navigate when clicking active tab', () => {
    render(
      <Provider store={store}>
        <BrowserRouter>
          <NavTabs active="claim-inbox" />
        </BrowserRouter>
      </Provider>
    );

    fireEvent.click(screen.getByText('Claim Inbox'));
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
```

### Why it works
- **jest.requireActual()**: Preserves other react-router functionality (Link, BrowserRouter, etc.)
- **Controlled navigation**: Can assert navigation was called with correct parameters
- **No actual navigation**: Tests run faster, no route changes needed
- **Clear mocking**: mockClear() in beforeEach prevents test pollution

### When to use
- Components that call useNavigate()
- Components with programmatic navigation
- Testing navigation logic without changing routes
- Any component that imports from 'react-router-dom'

---

## Pattern 8: beforeEach/afterEach Mock Cleanup

**Learned from**: `ClaimInfo.test.tsx`, `NavTabs.test.tsx`, `adminAPI.test.ts`
**Project**: payment-adminpage-nspay
**Use case**: All test files to prevent mock state pollution

### Example

```typescript
describe('ComponentName', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Optional: reset specific mocks
    mockNavigate.mockClear();
    mockApiCall.mockReset();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('test 1', () => { ... });
  it('test 2', () => { ... });
});
```

### Differences

- **jest.clearAllMocks()**: Clears call history but keeps implementation
- **jest.resetAllMocks()**: Clears history AND resets to original implementation
- **jest.restoreAllMocks()**: Restores original implementation (for spies)

### Why it works
- **Test isolation**: Each test starts with clean mock state
- **No cross-contamination**: Previous test's mock calls don't affect next test
- **Reliable assertions**: Can confidently assert "toHaveBeenCalledTimes(1)"
- **Prevents flaky tests**: Order of test execution doesn't matter

### When to use
- **Always**: Every test file should have this pattern
- Especially important with API mocks, navigation mocks, utility mocks
- When using jest.fn() or jest.spyOn()

---

## Pattern 9: Console Mock (Suppress Warnings in Tests)

**Learned from**: `ClaimInfo.test.tsx`
**Project**: payment-adminpage-nspay
**Use case**: Components that intentionally log to console or components that trigger React warnings

### Example

```typescript
describe('ClaimInfo', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    // Also works for: console.warn, console.error
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Tests...
});
```

### Why it works
- **Clean test output**: Suppresses expected console output
- **Focuses on real issues**: Makes actual errors visible
- **restoreAllMocks()**: Ensures console is restored after tests

### When to use
- Components that use console.log for debugging
- Tests that trigger expected React warnings
- When test output is too noisy
- **Don't use**: If console errors indicate real issues you should fix

---

## Multi-Repo Pattern References

### Current Project: payment-adminpage-nspay

**High-Coverage Reference Tests**:
1. `tests/pages/DetailPage/ClaimInfo.test.tsx`
   - Coverage: 96.86% lines, 97.72% functions
   - Lines: 781
   - Patterns: Rich fixtures, scenario organization, comprehensive edge cases

2. `tests/components/shared/NavTabs.test.tsx`
   - Coverage: 100% lines, 100% functions
   - Lines: 140
   - Patterns: Redux integration, createTestStore helper, navigation mocking, edge cases

3. `tests/api/adminAPI.test.ts`
   - Coverage: 75% lines (API layer)
   - Lines: 370
   - Patterns: API mocking, success/error paths, parameter validation

**Project Configuration**:
- Framework: Jest 26.6.3 + ts-jest
- Testing Library: @testing-library/react 12.1.5
- Coverage Thresholds: 85% across all metrics
- Test Directory: `tests/` (parallel to `src/`)

### Additional NPM Repos

(To be added as user provides additional repository paths)

---

## Pattern 10: Partial React Router Mocking

**Learned from**: `NavTabs.test.tsx` (lines 10-13)
**Project**: payment-adminpage-nspay
**Use case**: Testing components that use React Router v6 navigation hooks
**Success Rate**: 100% (7/7 tests passed)

### Example

```typescript
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Import component AFTER mock
import NavTabs from '../../../src/components/shared/Tasklist/NavTabs';

describe('Navigation Tests', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('should navigate when clicking tab', () => {
    render(
      <BrowserRouter>
        <NavTabs active="claim-inbox" />
      </BrowserRouter>
    );

    fireEvent.click(screen.getByText('Pending Clarification'));
    expect(mockNavigate).toHaveBeenCalledWith('/pending-clarifications?tab=2');
  });
});
```

### Why it works
- **Preserves Router Components**: `jest.requireActual` keeps BrowserRouter, Routes working
- **Mocks Navigation Only**: Only the navigation hook is mocked
- **Prevents Module Errors**: Avoids "Cannot find module" errors
- **Tests Navigation Logic**: Can verify navigation calls without actual routing

### When to use
- Components using React Router v6's useNavigate hook
- Testing navigation behavior without full routing setup

---

## Pattern 11: Loop-Based Enum Testing

**Learned from**: `adminAPI.test.ts` (lines 358-367)
**Project**: payment-adminpage-nspay
**Use case**: Testing functions that accept enum parameters
**Code Reduction**: 70% fewer lines vs individual tests

### Example

```typescript
import { TLSection } from '../../src/types/TLSectionEnum';

describe('getTasklistData', () => {
  it('should handle all sections', async () => {
    mockRequest.mockResolvedValue({
      data: {
        claims: [{ claimId: 'test' }],
        totalSize: 1,
      },
    });

    const sections = [
      TLSection.ClaimInbox,
      TLSection.PendingClarification,
      TLSection.Resubmitted,
      TLSection.SentToIntranet,
    ];

    for (const section of sections) {
      const result = await getTasklistData(section);
      expect(result.claims).toBeDefined();
    }
  });
});
```

### Why it works
- **Systematic Coverage**: Ensures all enum values are tested
- **Reduces Duplication**: 70% less code than individual test cases
- **Easy Maintenance**: Adding new enum = add one line to array

### When to use
- Functions with enum parameters (status, type, category, etc.)
- Testing endpoint routing based on type
- Testing different states or modes

---

## Pattern 12: Environment-Based Testing

**Learned from**: `adminAPI.test.ts` (lines 123-142)
**Project**: payment-adminpage-nspay
**Use case**: Testing code with environment-dependent behavior

### Example

```typescript
describe('getClaimDetailById', () => {
  afterEach(() => {
    delete process.env.ENVIRONMENT;
  });

  it('should use DEV endpoint in development', async () => {
    process.env.ENVIRONMENT = 'DEV';
    mockRequest.mockResolvedValue({ data: { claimId: '123' } });

    const result = await getClaimDetailById('123');

    expect(result).toEqual({ claimId: '123' });
  });

  it('should use PROD endpoint in production', async () => {
    process.env.ENVIRONMENT = 'PROD';
    mockRequest.mockResolvedValue({ data: { claimId: '456' } });

    const result = await getClaimDetailById('456');

    expect(result).toEqual({ claimId: '456' });
  });

  it('should handle missing environment', async () => {
    delete process.env.ENVIRONMENT;
    mockRequest.mockResolvedValue({ data: { claimId: '789' } });

    const result = await getClaimDetailById('789');

    expect(result).toEqual({ claimId: '789' });
  });
});
```

### Why it works
- **Catches Environment Bugs**: Finds issues specific to certain environments
- **Tests All Paths**: Ensures code works in dev, staging, prod
- **Prevents Production Issues**: Catches hardcoded URLs or wrong configs

### When to use
- API clients with different base URLs per environment
- Feature flags enabled/disabled by environment
- Authentication flows that differ between dev and prod

---

## Pattern Effectiveness Tracking

| Pattern | Success Rate | Avg Coverage Increase | Use Count |
|---------|--------------|----------------------|-----------|
| Rich Fixtures | N/A | N/A | 0 |
| createTestStore | N/A | N/A | 0 |
| Mock Before Import | N/A | N/A | 0 |
| Scenario Organization | N/A | N/A | 0 |
| API Testing (3 paths) | N/A | N/A | 0 |
| Edge Cases | N/A | N/A | 0 |

(Updated automatically as skill generates tests and tracks outcomes)

---

## Pattern Update Log

### 2026-01-14: Initial Pattern Library Created
- Extracted 9 core patterns from payment-adminpage-nspay project
- Source: ClaimInfo.test.tsx, NavTabs.test.tsx, adminAPI.test.ts
- Coverage range: 75-100%
- Total reference lines: 1,291 lines of high-quality test code

### Future Updates
- Track pattern effectiveness as tests are generated
- Add new patterns discovered in successful test generation
- Refine patterns based on failure analysis
- Expand with patterns from additional repos

---

## How to Use This Library

When generating tests:
1. **Identify file type**: Component, API, Redux, Utility
2. **Select applicable patterns**: Match patterns to file characteristics
3. **Combine patterns**: Most files need 3-5 patterns combined
4. **Adapt to project**: Follow project-specific conventions
5. **Validate**: Run tests, measure coverage, iterate

**Example**: Testing a Redux-connected component with API calls
- Pattern 2: createTestStore helper
- Pattern 3: Mock Before Import (for API mocks)
- Pattern 4: Scenario-based organization
- Pattern 6: Edge case coverage
- Pattern 7: Navigation mocking (if applicable)

Result: Comprehensive test suite with 85%+ coverage

---

*This pattern library is automatically updated as new successful patterns are discovered.*
