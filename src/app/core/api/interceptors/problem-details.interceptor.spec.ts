import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { problemDetailsInterceptor } from './problem-details.interceptor';
import { ApiError, NetworkError } from '../models/api-error';

describe('problemDetailsInterceptor', () => {
  let httpClient: HttpClient;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([problemDetailsInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should map problem details response to ApiError', () => {
    let caughtError: ApiError | undefined;

    httpClient.get('/api/test').subscribe({
      error: (err) => {
        caughtError = err;
      },
    });

    const req = httpTestingController.expectOne('/api/test');
    req.flush(
      {
        title: 'Validation Error',
        status: 400,
        detail: 'Invalid input data',
        code: 'VALIDATION_FAILED',
        errors: { email: ['Invalid email format'] },
        traceId: '12345',
      },
      { status: 400, statusText: 'Bad Request' },
    );

    expect(caughtError).toBeInstanceOf(ApiError);
    expect(caughtError?.status).toBe(400);
    expect(caughtError?.title).toBe('Validation Error');
    expect(caughtError?.detail).toBe('Invalid input data');
    expect(caughtError?.code).toBe('VALIDATION_FAILED');
    expect(caughtError?.errors?.['email']).toEqual(['Invalid email format']);
    expect(caughtError?.traceId).toBe('12345');
  });

  it('should map network error (status 0) to NetworkError', () => {
    let caughtError: unknown;

    httpClient.get('/api/test').subscribe({
      error: (err) => {
        caughtError = err;
      },
    });

    const req = httpTestingController.expectOne('/api/test');
    req.error(new ProgressEvent('error'), { status: 0, statusText: 'Unknown Error' });

    expect(caughtError).toBeInstanceOf(NetworkError);
  });
});
