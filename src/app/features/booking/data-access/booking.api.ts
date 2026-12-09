import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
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

  listBookings(status?: string): Observable<Booking[]> {
    let params = new HttpParams();
    if (status && status !== 'all') {
      params = params.set('status', status);
    }
    return this.http.get<unknown>(`${this.baseUrl}/bookings`, { params }).pipe(
      map((res) => {
        if (Array.isArray(res)) return res as Booking[];
        const record = res as { data?: unknown; items?: unknown };
        if (record && Array.isArray(record.data)) {
          return record.data as Booking[];
        }
        if (record && Array.isArray(record.items)) {
          return record.items as Booking[];
        }
        return [];
      }),
    );
  }

  cancelBooking(id: string, idempotencyKey: string): Observable<Booking> {
    return this.http.post<Booking>(
      `${this.baseUrl}/bookings/${id}/cancel`,
      {},
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      },
    );
  }
}
