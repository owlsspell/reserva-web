import { Injectable, computed, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { AuthApi, LoginDto, RegisterDto, UserResponse } from './auth.api';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly tokenStorage = inject(TokenStorageService);
  private readonly authApi = inject(AuthApi);

  private readonly _user = signal<UserResponse | null>(null);
  private readonly _accessToken = signal<string | null>(this.tokenStorage.getAccessToken());

  readonly user = this._user.asReadonly();
  readonly accessToken = this._accessToken.asReadonly();
  readonly isAuthenticated = computed(() => !!this._accessToken() && !!this._user());
  readonly isAdmin = computed(() => this._user()?.role === 'admin');

  setSession(user: UserResponse, accessToken: string, refreshToken: string): void {
    this._user.set(user);
    this._accessToken.set(accessToken);
    this.tokenStorage.setAccessToken(accessToken);
    this.tokenStorage.setRefreshToken(refreshToken);
  }

  clearSession(): void {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (refreshToken) {
      firstValueFrom(this.authApi.logout(refreshToken)).catch(() => {
        // Ignore logout errors during local session clear
      });
    }
    this._user.set(null);
    this._accessToken.set(null);
    this.tokenStorage.clear();
  }

  async restoreSession(): Promise<void> {
    const refreshToken = this.tokenStorage.getRefreshToken();
    if (!refreshToken) {
      return;
    }

    try {
      const tokens = await firstValueFrom(this.authApi.refresh(refreshToken));
      this._accessToken.set(tokens.accessToken);
      this.tokenStorage.setAccessToken(tokens.accessToken);
      this.tokenStorage.setRefreshToken(tokens.refreshToken);

      const user = await firstValueFrom(this.authApi.me());
      this._user.set(user);
    } catch {
      this.tokenStorage.clear();
      this._user.set(null);
      this._accessToken.set(null);
    }
  }

  async login(dto: LoginDto): Promise<void> {
    const tokens = await firstValueFrom(this.authApi.login(dto));
    this._accessToken.set(tokens.accessToken);
    this.tokenStorage.setAccessToken(tokens.accessToken);
    this.tokenStorage.setRefreshToken(tokens.refreshToken);

    const user = await firstValueFrom(this.authApi.me());
    this._user.set(user);
  }

  async register(dto: RegisterDto): Promise<void> {
    const res = await firstValueFrom(this.authApi.register(dto));
    this.setSession(res.user, res.tokens.accessToken, res.tokens.refreshToken);
  }
}
