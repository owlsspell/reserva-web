import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from './session.store';

export const roleGuard = (requiredRole: string): CanActivateFn => {
  return () => {
    const sessionStore = inject(SessionStore);
    const router = inject(Router);

    if (sessionStore.isAuthenticated() && sessionStore.user()?.role === requiredRole) {
      return true;
    }

    return router.createUrlTree(['/']);
  };
};


