export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  instance?: string;
  code?: string;
  errors?: Record<string, string[]>;
  traceId?: string;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly title: string;
  readonly detail: string;
  readonly errors?: Record<string, string[]>;
  readonly traceId?: string;

  constructor(
    errorResponse:
      | ProblemDetails
      | {
          status: number;
          message: string;
          title?: string;
          code?: string;
          detail?: string;
          errors?: Record<string, string[]>;
          traceId?: string;
        },
  ) {
    const titleVal = 'title' in errorResponse ? errorResponse.title : undefined;
    const messageVal = 'message' in errorResponse ? errorResponse.message : undefined;
    super(titleVal || messageVal || 'An error occurred');
    this.name = 'ApiError';
    this.status = errorResponse.status;
    this.code =
      'code' in errorResponse && errorResponse.code ? errorResponse.code : 'UNKNOWN_ERROR';
    this.title = titleVal || 'Error';
    this.detail =
      'detail' in errorResponse && errorResponse.detail ? errorResponse.detail : this.message;
    this.errors = 'errors' in errorResponse ? errorResponse.errors : undefined;
    this.traceId = 'traceId' in errorResponse ? errorResponse.traceId : undefined;
  }
}

export class NetworkError extends Error {
  constructor(message = 'Network connection failed') {
    super(message);
    this.name = 'NetworkError';
  }
}
