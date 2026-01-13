import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import { configureStore } from '@reduxjs/toolkit';
import {{REDUCER_NAME}} from '{{REDUCER_PATH}}';
import {{COMPONENT_NAME}} from '{{COMPONENT_PATH}}';
{{TYPE_IMPORTS}}

{{MOCKS}}

// Helper to create test store with preloaded state
const createTestStore = (preloadedState: any = {}) => {
  return configureStore({
    reducer: {
      {{SLICE_NAME}}: {{REDUCER_NAME}},
    },
    preloadedState: {
      {{SLICE_NAME}}: preloadedState,
    },
  });
};

// Helper to render with Redux and Router
const renderWithProviders = (
  component: React.ReactElement,
  initialState: any = {{DEFAULT_STATE}}
) => {
  const store = createTestStore(initialState);
  return {
    ...render(
      <Provider store={store}>
        <BrowserRouter>
          {component}
        </BrowserRouter>
      </Provider>
    ),
    store,
  };
};

{{FIXTURES}}

describe('{{COMPONENT_NAME}} with Redux', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Initial State Rendering', () => {
    it('should render with initial state', () => {
      const initialState = {{INITIAL_STATE}};
      renderWithProviders(<{{COMPONENT_NAME}} />, initialState);

      expect(screen.getByText('{{EXPECTED_TEXT}}')).toBeInTheDocument();
    });

    it('should display state-driven content', () => {
      const initialState = {{STATE_WITH_DATA}};
      renderWithProviders(<{{COMPONENT_NAME}} />, initialState);

      expect(screen.getByText('{{DATA_DEPENDENT_TEXT}}')).toBeInTheDocument();
    });
  });

  describe('State Changes', () => {
    it('should update UI when state changes', () => {
      const { store } = renderWithProviders(<{{COMPONENT_NAME}} />);

      // Dispatch action
      store.dispatch({{ACTION}}({{ACTION_PAYLOAD}}));

      // Check updated state
      const state = store.getState().{{SLICE_NAME}};
      expect(state.{{PROPERTY}}).toBe({{EXPECTED_VALUE}});

      // Check UI updated
      expect(screen.getByText('{{UPDATED_TEXT}}')).toBeInTheDocument();
    });

    {{ADDITIONAL_STATE_TESTS}}
  });

  describe('User Interactions with State', () => {
    it('should dispatch action on user interaction', () => {
      const { store } = renderWithProviders(<{{COMPONENT_NAME}} />);

      fireEvent.click(screen.getByText('{{BUTTON_TEXT}}'));

      const state = store.getState().{{SLICE_NAME}};
      expect(state.{{PROPERTY}}).toBe({{EXPECTED_VALUE}});
    });

    {{ADDITIONAL_INTERACTION_TESTS}}
  });

  describe('Selectors', () => {
    it('should select data from state', () => {
      const stateWithData = {{STATE_WITH_SPECIFIC_DATA}};
      renderWithProviders(<{{COMPONENT_NAME}} />, stateWithData);

      expect(screen.getByText('{{SELECTOR_RESULT}}')).toBeInTheDocument();
    });

    {{ADDITIONAL_SELECTOR_TESTS}}
  });

  describe('Edge Cases with State', () => {
    it('should handle empty state', () => {
      const emptyState = {{EMPTY_STATE}};
      renderWithProviders(<{{COMPONENT_NAME}} />, emptyState);

      expect(screen.getByText('{{EMPTY_MESSAGE}}')).toBeInTheDocument();
    });

    it('should handle loading state', () => {
      const loadingState = { ...{{DEFAULT_STATE}}, isLoading: true };
      renderWithProviders(<{{COMPONENT_NAME}} />, loadingState);

      expect(screen.getByText('Loading...')).toBeInTheDocument();
    });

    it('should handle error state', () => {
      const errorState = { ...{{DEFAULT_STATE}}, error: 'Error message' };
      renderWithProviders(<{{COMPONENT_NAME}} />, errorState);

      expect(screen.getByText('Error message')).toBeInTheDocument();
    });

    {{ADDITIONAL_EDGE_TESTS}}
  });
});
