import {
  ApplicationConfig,
  provideAppInitializer,
  provideBrowserGlobalErrorListeners,
  inject,
} from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { routes } from './app.routes';
import { provideClientHydration } from '@angular/platform-browser';
import { requestIdInterceptor } from './core/api/interceptors/request-id.interceptor';
import { baseUrlInterceptor } from './core/api/interceptors/base-url.interceptor';
import { authInterceptor } from './core/api/interceptors/auth.interceptor';
import { problemDetailsInterceptor } from './core/api/interceptors/problem-details.interceptor';
import { SessionStore } from './core/auth/session.store';
import { Clock, SystemClock } from './core/time/clock.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideClientHydration(),
    provideHttpClient(
      withInterceptors([
        requestIdInterceptor,
        baseUrlInterceptor,
        authInterceptor,
        problemDetailsInterceptor,
      ]),
    ),
    { provide: Clock, useClass: SystemClock },
    provideAppInitializer(() => {
      const sessionStore = inject(SessionStore);
      return sessionStore.restoreSession();
    }),
  ],
};
