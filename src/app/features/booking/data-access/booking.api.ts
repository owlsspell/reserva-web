import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { API_BASE_URL } from '../../../core/api/api-base-url.token';
import {
  Booking,
  CreateHoldCommand,
  DayAvailability,
  BackendAvailabilityDto,
  TimeSlot,
} from '../domain/booking.model';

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

  getAvailability(
    resourceId: string,
    from: string,
    to: string,
    timezone = 'UTC',
  ): Observable<DayAvailability[]> {
    const params = new HttpParams().set('from', from).set('to', to);
    return this.http
      .get<BackendAvailabilityDto | DayAvailability[]>(
        `${this.baseUrl}/resources/${resourceId}/availability`,
        { params },
      )
      .pipe(
        map((res) => {
          // If response is already an array of DayAvailability
          if (Array.isArray(res)) {
            if (res.length === 0 || 'date' in res[0]) {
              return res as DayAvailability[];
            }
          }

          // Response is BackendAvailabilityDto: { resourceId, timezone, durationMinutes, slots }
          const dto = res as BackendAvailabilityDto;
          const rawSlots = dto.slots ?? [];
          const tz = dto.timezone ?? timezone;

          const timeFormatter = new Intl.DateTimeFormat('en-GB', {
            timeZone: tz,
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
          });

          const dateFormatter = new Intl.DateTimeFormat('en-CA', {
            timeZone: tz,
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
          });

          const mapByDate = new Map<string, TimeSlot[]>();
          for (const rawSlot of rawSlots) {
            if (!rawSlot.startsAt) continue;
            const startDateObj = new Date(rawSlot.startsAt);
            const endDateObj = rawSlot.endsAt ? new Date(rawSlot.endsAt) : startDateObj;

            const date = dateFormatter.format(startDateObj);
            const startTime = timeFormatter.format(startDateObj);
            const endTime = timeFormatter.format(endDateObj);
            const label = `${startTime} - ${endTime}`;

            const slot: TimeSlot = {
              startsAt: rawSlot.startsAt,
              endsAt: rawSlot.endsAt ?? rawSlot.startsAt,
              available: rawSlot.available ?? true,
              label,
            };

            if (!mapByDate.has(date)) {
              mapByDate.set(date, []);
            }
            mapByDate.get(date)!.push(slot);
          }

          const result: DayAvailability[] = [];
          for (const [date, slots] of mapByDate.entries()) {
            result.push({ date, slots });
          }
          return result.sort((a, b) => a.date.localeCompare(b.date));
        }),
      );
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

  createPaymentIntent(bookingId: string, idempotencyKey: string): Observable<{ clientSecret: string }> {
    return this.http.post<{ clientSecret: string }>(
      `${this.baseUrl}/bookings/${bookingId}/payment-intent`,
      {},
      {
        headers: {
          'Idempotency-Key': idempotencyKey,
        },
      },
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
