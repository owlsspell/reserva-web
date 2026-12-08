import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError, NetworkError, ProblemDetails } from '../models/api-error';

export const problemDetailsInterceptor: HttpInterceptorFn = (req, next) => {
  return next(req).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse) {
        if (error.status === 0) {
          return throwError(() => new NetworkError());
        }

        const errorBody = error.error as ProblemDetails | string | null;
        if (
          errorBody &&
          typeof errorBody === 'object' &&
          ('title' in errorBody || 'status' in errorBody)
        ) {
          return throwError(() => new ApiError(errorBody));
        }

        return throwError(
          () =>
            new ApiError({
              status: error.status,
              title: error.statusText || 'Error',
              detail: typeof errorBody === 'string' ? errorBody : error.message,
              code: 'HTTP_ERROR',
            }),
        );
      }
      return throwError(() => error);
    }),
  );
};
