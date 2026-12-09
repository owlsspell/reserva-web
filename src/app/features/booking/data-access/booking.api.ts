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

  listBookings(
    status?: string,
    cursor?: string,
    limit = 10,
  ): Observable<{ items: Booking[]; nextCursor?: string }> {
    let params = new HttpParams().set('limit', limit.toString());

    if (status && status !== 'all') {
      params = params.set('status', status);
    }
    if (cursor) {
      params = params.set('cursor', cursor);
    }
    return this.http.get<unknown>(`${this.baseUrl}/bookings`, { params }).pipe(
      map((res) => {
        if (Array.isArray(res)) return { items: res as Booking[] };
        const record = res as {
          data?: unknown;
          items?: unknown;
          page?: { nextCursor?: string };
          nextCursor?: string;
        };
        const items = (
          Array.isArray(record?.data)
            ? record.data
            : Array.isArray(record?.items)
              ? record.items
              : []
        ) as Booking[];
        const nextCursor = record?.page?.nextCursor ?? record?.nextCursor;
        return { items, nextCursor };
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
