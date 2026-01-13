import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
{{REDUX_IMPORTS}}
{{ROUTER_IMPORTS}}
{{COMPONENT_IMPORT}}

// Mocks MUST come before other imports
{{MOCKS}}

{{OTHER_IMPORTS}}

{{FIXTURES}}

{{HELPER_FUNCTIONS}}

describe('{{COMPONENT_NAME}}', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Rendering', () => {
    it('should render without crashing', () => {
      {{RENDER_SETUP}}
      const { container } = render(<{{COMPONENT_NAME}} {...defaultProps} />);
      expect(container).toBeInTheDocument();
    });

    it('should display expected content', () => {
      {{RENDER_SETUP}}
      render(<{{COMPONENT_NAME}} {...defaultProps} />);
      expect(screen.getByText('{{EXPECTED_TEXT}}')).toBeInTheDocument();
    });

    {{ADDITIONAL_RENDER_TESTS}}
  });

  describe('User Interactions', () => {
    it('should handle user interactions', () => {
      {{RENDER_SETUP}}
      const mockHandler = jest.fn();
      render(<{{COMPONENT_NAME}} {{EVENT_PROP}}={mockHandler} />);

      fireEvent.click(screen.getByText('{{BUTTON_TEXT}}'));
      expect(mockHandler).toHaveBeenCalled();
    });

    {{ADDITIONAL_INTERACTION_TESTS}}
  });

  {{REDUX_TESTS}}

  {{API_TESTS}}

  describe('Edge Cases', () => {
    it('should handle empty data', () => {
      {{RENDER_SETUP}}
      render(<{{COMPONENT_NAME}} data={[]} />);
      expect(screen.getByText('{{EMPTY_MESSAGE}}')).toBeInTheDocument();
    });

    it('should handle null values', () => {
      {{RENDER_SETUP}}
      render(<{{COMPONENT_NAME}} value={null} />);
      expect(screen.queryByText('{{NULL_TEXT}}')).not.toBeInTheDocument();
    });

    it('should handle negative numbers', () => {
      {{RENDER_SETUP}}
      render(<{{COMPONENT_NAME}} count={-5} />);
      expect(screen.getByText('0')).toBeInTheDocument();
    });

    {{ADDITIONAL_EDGE_TESTS}}
  });
});
