import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private accessToken: string | null = null;
  private readonly REFRESH_TOKEN_KEY = 'reserva_refresh_token';

  getAccessToken(): string | null {
    return this.accessToken;
  }

  setAccessToken(token: string | null): void {
    this.accessToken = token;
  }

  getRefreshToken(): string | null {
    if (typeof sessionStorage === 'undefined') return null;
    return sessionStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  setRefreshToken(token: string | null): void {
    if (typeof sessionStorage === 'undefined') return;
    if (token) {
      sessionStorage.setItem(this.REFRESH_TOKEN_KEY, token);
    } else {
      sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);
    }
  }

  clear(): void {
    this.accessToken = null;
    if (typeof sessionStorage !== 'undefined') {
      sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);
    }
  }
}
