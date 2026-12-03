import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { components } from '../api/generated/schema';

export type AuthTokensResponse = components['schemas']['AuthTokensResponseDto'];
export type UserResponse = components['schemas']['UserResponseDto'];

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  refresh(refreshToken: string): Observable<AuthTokensResponse> {
    return this.http.post<AuthTokensResponse>('/api/auth/refresh', { refreshToken });
  }

  me(): Observable<UserResponse> {
    return this.http.get<UserResponse>('/api/me');
  }

  logout(refreshToken: string): Observable<void> {
    return this.http.post<void>('/api/auth/logout', { refreshToken });
  }
}
