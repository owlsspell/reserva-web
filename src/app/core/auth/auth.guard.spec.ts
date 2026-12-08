import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { authGuard } from './auth.guard';
import { SessionStore } from './session.store';
import { TokenStorageService } from './token-storage.service';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

describe('authGuard', () => {
  let sessionStore: SessionStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SessionStore,
        TokenStorageService,
        provideHttpClient(withInterceptors([])),
        provideHttpClientTesting(),
      ],
    });

    sessionStore = TestBed.inject(SessionStore);
  });

  it('should redirect to login if user is not authenticated', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/protected' } as RouterStateSnapshot),
    );
    expect(result).toBeInstanceOf(UrlTree);
  });

  it('should allow activation if user is authenticated', () => {
    sessionStore.setSession(
      {
        id: '1',
        email: 'test@reserva.dev',
        name: 'Test',
        role: 'customer',
        createdAt: '2026-01-01T00:00:00Z',
      },
      'access-token',
      'refresh-token',
    );

    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/protected' } as RouterStateSnapshot),
    );
    expect(result).toBe(true);
  });
});
