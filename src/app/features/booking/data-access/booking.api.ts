import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../../../core/api/api-base-url.token';
import { Booking, CreateHoldCommand } from '../domain/booking.model';

@Injectable({ providedIn: 'root' })
export class BookingApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  createHold(command: CreateHoldCommand, idempotencyKey: string): Observable<Booking> {
    return this.http.post<Booking>(`${this.baseUrl}/bookings`, command, {
      headers: {
        'Idempotency-Key': idempotencyKey,
      },
    });
  }
}
