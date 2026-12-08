import {
  HttpInterceptorFn,
  HttpErrorResponse,
  HttpBackend,
  HttpClient,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, filter, Subject, switchMap, take, throwError } from 'rxjs';
import { TokenStorageService } from '../../auth/token-storage.service';
import { API_BASE_URL } from '../api-base-url.token';
import type { components } from '../generated/schema';

type AuthTokensResponse = components['schemas']['AuthTokensResponseDto'];

let isRefreshing = false;
const refreshTokenSubject = new Subject<string | null>();

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenStorage = inject(TokenStorageService);
  const httpBackend = inject(HttpBackend);
  const rawHttpClient = new HttpClient(httpBackend);
  const baseUrl = inject(API_BASE_URL);

  const isAuthEndpoint = req.url.includes('/auth/');

  const accessToken = tokenStorage.getAccessToken();
  let authReq = req;

  if (accessToken && !isAuthEndpoint) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${accessToken}`,
      },
    });
  }

  return next(authReq).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401 && !isAuthEndpoint) {
        const refreshToken = tokenStorage.getRefreshToken();
        if (!refreshToken) {
          tokenStorage.clear();
          return throwError(() => error);
        }

        if (!isRefreshing) {
          isRefreshing = true;
          refreshTokenSubject.next(null);

          rawHttpClient
            .post<AuthTokensResponse>(`${baseUrl}/auth/refresh`, { refreshToken })
            .subscribe({
              next: (res) => {
                isRefreshing = false;
                tokenStorage.setAccessToken(res.accessToken);
                tokenStorage.setRefreshToken(res.refreshToken);
                refreshTokenSubject.next(res.accessToken);
              },
              error: (err) => {
                isRefreshing = false;
                tokenStorage.clear();
                refreshTokenSubject.next(null);
                return throwError(() => err);
              },
            });
        }

        return refreshTokenSubject.pipe(
          filter((token): token is string => token !== null),
          take(1),
          switchMap((newToken) => {
            const retriedReq = req.clone({
              setHeaders: {
                Authorization: `Bearer ${newToken}`,
              },
            });
            return next(retriedReq);
          }),
        );
      }

      return throwError(() => error);
    }),
  );
};
