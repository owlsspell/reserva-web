import { HttpInterceptorFn } from '@angular/common/http';

export const requestIdInterceptor: HttpInterceptorFn = (req, next) => {
  const requestId =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : Math.random().toString(36).substring(2);
  const clonedReq = req.clone({
    setHeaders: {
      'X-Request-Id': requestId,
    },
  });
  return next(clonedReq);
};
