import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorageService);
    sessionStorage.clear();
  });

  afterEach(() => {
    sessionStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should manage access token in memory', () => {
    expect(service.getAccessToken()).toBeNull();
    service.setAccessToken('access-123');
    expect(service.getAccessToken()).toBe('access-123');
    service.setAccessToken(null);
    expect(service.getAccessToken()).toBeNull();
  });

  it('should manage refresh token in sessionStorage', () => {
    expect(service.getRefreshToken()).toBeNull();
    service.setRefreshToken('refresh-456');
    expect(service.getRefreshToken()).toBe('refresh-456');
    expect(sessionStorage.getItem('reserva_refresh_token')).toBe('refresh-456');
    service.setRefreshToken(null);
    expect(service.getRefreshToken()).toBeNull();
  });

  it('should clear both tokens', () => {
    service.setAccessToken('access-123');
    service.setRefreshToken('refresh-456');
    service.clear();
    expect(service.getAccessToken()).toBeNull();
    expect(service.getRefreshToken()).toBeNull();
  });
});
