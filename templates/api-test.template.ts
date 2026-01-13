import { {{FUNCTION_NAMES}} } from '{{MODULE_PATH}}';
{{AXIOS_IMPORT}}
{{TYPE_IMPORTS}}

// Mock API service before imports
jest.mock('{{API_SERVICE_PATH}}', () => ({
  request: mockRequest
}));

const mockRequest = jest.fn();
{{ADDITIONAL_MOCKS}}

describe('{{MODULE_NAME}}', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  {{FUNCTION_TESTS}}
});

// Template for each function:
/*
describe('{{FUNCTION_NAME}}', () => {
  it('should call API with correct parameters', async () => {
    const mockData = {{MOCK_RESPONSE_DATA}};
    mockRequest.mockResolvedValue({ data: mockData });

    const result = await {{FUNCTION_NAME}}({{PARAMS}});

    expect(mockRequest).toHaveBeenCalledWith({
      method: '{{METHOD}}',
      url: '{{URL}}',
      {{REQUEST_CONFIG}}
    });
    expect(result).toEqual({{EXPECTED_RESULT}});
  });

  it('should handle API success response', async () => {
    const mockData = {{MOCK_SUCCESS_DATA}};
    mockRequest.mockResolvedValue({ data: mockData });

    const result = await {{FUNCTION_NAME}}({{PARAMS}});

    expect(result).toBeDefined();
    expect(result).toHaveProperty('{{EXPECTED_PROPERTY}}');
  });

  it('should handle API error response', async () => {
    const errorMessage = 'API Error';
    mockRequest.mockRejectedValue(new Error(errorMessage));

    await expect({{FUNCTION_NAME}}({{PARAMS}})).rejects.toThrow(errorMessage);
  });

  it('should handle network error', async () => {
    mockRequest.mockRejectedValue(new Error('Network Error'));

    await expect({{FUNCTION_NAME}}({{PARAMS}})).rejects.toThrow('Network Error');
  });

  {{#if HAS_PARAMS}}
  it('should validate required parameters', async () => {
    await expect({{FUNCTION_NAME}}()).rejects.toThrow();
  });

  it('should handle invalid parameters', async () => {
    await expect({{FUNCTION_NAME}}(null)).rejects.toThrow();
  });
  {{/if}}

  {{#if HAS_TRANSFORMATION}}
  it('should transform response data correctly', async () => {
    const rawData = {{RAW_API_DATA}};
    mockRequest.mockResolvedValue({ data: rawData });

    const result = await {{FUNCTION_NAME}}({{PARAMS}});

    expect(result).toEqual({{TRANSFORMED_DATA}});
  });
  {{/if}}

  it('should handle empty response', async () => {
    mockRequest.mockResolvedValue({ data: null });

    const result = await {{FUNCTION_NAME}}({{PARAMS}});

    expect(result).toBeNull();
  });
});
*/
