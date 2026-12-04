import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import type { components } from '../api/generated/schema';

export type AuthTokensResponse = components['schemas']['AuthTokensResponseDto'];
export type UserResponse = components['schemas']['UserResponseDto'];
export type LoginDto = components['schemas']['LoginDto'];
export type RegisterDto = components['schemas']['RegisterDto'];
export type RegisterResponse = components['schemas']['RegisterResponseDto'];

@Injectable({ providedIn: 'root' })
export class AuthApi {
  private readonly http = inject(HttpClient);

  login(dto: LoginDto): Observable<AuthTokensResponse> {
    return this.http.post<AuthTokensResponse>('/api/auth/login', dto);
  }

  register(dto: RegisterDto): Observable<RegisterResponse> {
    return this.http.post<RegisterResponse>('/api/auth/register', dto);
  }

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
