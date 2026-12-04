import { TestBed } from '@angular/core/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { SessionStore } from './session.store';
import { TokenStorageService } from './token-storage.service';
import { baseUrlInterceptor } from '../api/interceptors/base-url.interceptor';
import { authInterceptor } from '../api/interceptors/auth.interceptor';
import type { UserResponse, AuthTokensResponse } from './auth.api';

describe('SessionStore', () => {
  let store: SessionStore;
  let httpMock: HttpTestingController;
  let tokenStorage: TokenStorageService;

  const mockUser: UserResponse = {
    id: 'user-1',
    email: 'test@reserva.dev',
    name: 'Test User',
    role: 'customer',
    createdAt: '2026-01-01T00:00:00Z',
  };

  const mockTokens: AuthTokensResponse = {
    accessToken: 'access-token-xyz',
    refreshToken: 'refresh-token-abc',
    expiresIn: 900,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SessionStore,
        TokenStorageService,
        provideHttpClient(withInterceptors([baseUrlInterceptor, authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    store = TestBed.inject(SessionStore);
    httpMock = TestBed.inject(HttpTestingController);
    tokenStorage = TestBed.inject(TokenStorageService);
    sessionStorage.clear();
  });


  afterEach(() => {
    httpMock.verify();
    TestBed.resetTestingModule();
    sessionStorage.clear();
  });

  it('should be created and initially unauthenticated', () => {
    expect(store).toBeTruthy();
    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(store.isAdmin()).toBe(false);
  });

  it('should set session correctly', () => {
    store.setSession(mockUser, mockTokens.accessToken, mockTokens.refreshToken);
    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()).toEqual(mockUser);
    expect(store.isAdmin()).toBe(false);
    expect(tokenStorage.getAccessToken()).toBe(mockTokens.accessToken);
    expect(tokenStorage.getRefreshToken()).toBe(mockTokens.refreshToken);
  });

  it('should restore session successfully when refresh token exists', async () => {
    tokenStorage.setRefreshToken('stored-refresh-token');

    const restorePromise = store.restoreSession();

    const refreshReq = httpMock.expectOne('/api/v1/auth/refresh');
    expect(refreshReq.request.method).toBe('POST');
    refreshReq.flush(mockTokens);

    await Promise.resolve();

    const meReq = httpMock.expectOne('/api/v1/me');
    expect(meReq.request.method).toBe('GET');
    meReq.flush(mockUser);

    await restorePromise;

    expect(store.isAuthenticated()).toBe(true);
    expect(store.user()).toEqual(mockUser);
    expect(tokenStorage.getAccessToken()).toBe(mockTokens.accessToken);
  });

  it('should clear session and tokens if session restoration fails', async () => {
    tokenStorage.setRefreshToken('expired-refresh-token');
    tokenStorage.setAccessToken('old-access');

    const restorePromise = store.restoreSession();

    const refreshReq = httpMock.expectOne('/api/v1/auth/refresh');
    refreshReq.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

    await restorePromise;

    expect(store.isAuthenticated()).toBe(false);
    expect(store.user()).toBeNull();
    expect(tokenStorage.getAccessToken()).toBeNull();
    expect(tokenStorage.getRefreshToken()).toBeNull();
  });
});

