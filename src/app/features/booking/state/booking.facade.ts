import { Injectable, computed, inject, signal } from '@angular/core';
import { finalize, firstValueFrom } from 'rxjs';
import { BookingApi } from '../data-access/booking.api';
import { Booking, DayAvailability, TimeSlot } from '../domain/booking.model';
import { ErrorPresenter, PresentedError } from '../../../core/errors/error-presenter.service';
import { ApiError } from '../../../core/api/models/api-error';

@Injectable({ providedIn: 'root' })
export class BookingFacade {
  private readonly bookingApi = inject(BookingApi);
  private readonly errorPresenter = inject(ErrorPresenter);

  // UI state
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<PresentedError | null>(null);
  private readonly _currentBooking = signal<Booking | null>(null);
  private readonly _bookings = signal<Booking[]>([]);
  private readonly _statusFilter = signal<string>('all');
  private readonly _idempotencyKey = signal<string>(crypto.randomUUID());
  private readonly _cancelIdempotencyKey = signal<string>(crypto.randomUUID());

  // Availability & Selection state
  private readonly _availability = signal<DayAvailability[]>([]);
  private readonly _selectedDay = signal<string | null>(null);
  private readonly _selectedSlot = signal<TimeSlot | null>(null);

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly currentBooking = this._currentBooking.asReadonly();
  readonly bookings = this._bookings.asReadonly();
  readonly statusFilter = this._statusFilter.asReadonly();
  readonly idempotencyKey = this._idempotencyKey.asReadonly();

  readonly availability = this._availability.asReadonly();
  readonly selectedDay = this._selectedDay.asReadonly();
  readonly selectedSlot = this._selectedSlot.asReadonly();

  readonly days = computed(() => this._availability().map((d) => d.date));
  readonly slotsForSelectedDay = computed(() => {
    const day = this._selectedDay();
    const found = this._availability().find((d) => d.date === day);
    return found ? found.slots : [];
  });

  renewIdempotencyKey(): void {
    this._idempotencyKey.set(crypto.randomUUID());
  }

  clearCurrentBooking(): void {
    this._currentBooking.set(null);
    this._selectedSlot.set(null);
  }

  selectDay(date: string): void {
    this._selectedDay.set(date);
    this._selectedSlot.set(null);
  }

  selectSlot(slot: TimeSlot): void {
    this._selectedSlot.set(slot);
  }

  async loadAvailability(resourceId: string, timezone = 'UTC'): Promise<void> {
    this._loading.set(true);
    this._error.set(null);

    const today = new Date();
    const from = today.toISOString().split('T')[0];
    const endDate = new Date();
    endDate.setDate(today.getDate() + 7);
    const to = endDate.toISOString().split('T')[0];

    try {
      const result = await firstValueFrom(
        this.bookingApi.getAvailability(resourceId, from, to, timezone),
      );
      this._availability.set(result);
      if (result.length > 0 && !this._selectedDay()) {
        this._selectedDay.set(result[0].date);
      }
    } catch {
      // Fallback mock availability if backend endpoint (M6.1) is not ready yet
      const mockDays: DayAvailability[] = [];
      for (let i = 0; i < 7; i++) {
        const d = new Date();
        d.setDate(today.getDate() + i);
        const dateStr = d.toISOString().split('T')[0];
        const slots: TimeSlot[] = [
          {
            startsAt: `${dateStr}T09:00:00.000Z`,
            endsAt: `${dateStr}T10:00:00.000Z`,
            available: true,
            label: '09:00 - 10:00',
          },
          {
            startsAt: `${dateStr}T10:00:00.000Z`,
            endsAt: `${dateStr}T11:00:00.000Z`,
            available: i !== 2,
            label: '10:00 - 11:00',
          },
          {
            startsAt: `${dateStr}T11:00:00.000Z`,
            endsAt: `${dateStr}T12:00:00.000Z`,
            available: true,
            label: '11:00 - 12:00',
          },
          {
            startsAt: `${dateStr}T14:00:00.000Z`,
            endsAt: `${dateStr}T15:00:00.000Z`,
            available: false,
            label: '14:00 - 15:00',
          },
          {
            startsAt: `${dateStr}T15:00:00.000Z`,
            endsAt: `${dateStr}T16:00:00.000Z`,
            available: true,
            label: '15:00 - 16:00',
          },
        ];
        mockDays.push({ date: dateStr, slots });
      }
      this._availability.set(mockDays);
      if (mockDays.length > 0 && !this._selectedDay()) {
        this._selectedDay.set(mockDays[0].date);
      }
    } finally {
      this._loading.set(false);
    }
  }

  private readonly _nextCursor = signal<string | null>(null);
  readonly nextCursor = this._nextCursor.asReadonly();

  setStatusFilter(status: string): void {
    this._statusFilter.set(status);
    this._nextCursor.set(null);
    this.loadBookings(status, false);
  }

  loadBookings(status?: string, append = false, limit = 10): void {
    const filter = status ?? this._statusFilter();
    const cursor = append ? this._nextCursor() : null;

    this._loading.set(true);
    this._error.set(null);

    this.bookingApi
      .listBookings(filter, cursor ?? undefined, limit)
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (result) => {
          if (append) {
            this._bookings.update((current) => [...current, ...result.items]);
          } else {
            this._bookings.set(result.items);
          }
          this._nextCursor.set(result.nextCursor ?? null);
        },
        error: (err: unknown) => {
          const presented = this.errorPresenter.present(err);
          this._error.set(presented);
        },
      });
  }

  loadMore(): void {
    if (this._loading() || !this._nextCursor()) return;
    this.loadBookings(undefined, true);
  }

  cancelBooking(id: string, onSuccess?: () => void): void {
    this._loading.set(true);
    this._error.set(null);

    this.bookingApi
      .cancelBooking(id, this._cancelIdempotencyKey())
      .pipe(
        finalize(() => {
          this._loading.set(false);
          this._cancelIdempotencyKey.set(crypto.randomUUID());
        }),
      )
      .subscribe({
        next: () => {
          // Update local bookings state
          this._bookings.update((list) =>
            list.map((b) => (b.id === id ? { ...b, status: 'cancelled' as const } : b)),
          );
          onSuccess?.();
        },
        error: (err: unknown) => {
          const presented = this.errorPresenter.present(err);
          this._error.set(presented);
        },
      });
  }

  holdSlot(
    resourceId: string,
    startsAt: string,
    endsAt: string,
    onSlotUnavailable?: () => void,
  ): void {
    this._loading.set(true);
    this._error.set(null);

    this.bookingApi
      .createHold({ resourceId, startsAt, endsAt }, this._idempotencyKey())
      .pipe(finalize(() => this._loading.set(false)))
      .subscribe({
        next: (booking) => {
          this._currentBooking.set(booking);
        },
        error: (err: unknown) => {
          const presented = this.errorPresenter.present(err);
          this._error.set(presented);
          if (err instanceof ApiError && err.code === 'SLOT_UNAVAILABLE') {
            onSlotUnavailable?.();
          }
        },
      });
  }

  holdSelectedSlot(resourceId: string, onSlotUnavailable?: () => void): void {
    const slot = this._selectedSlot();
    if (!slot) return;
    this.holdSlot(resourceId, slot.startsAt, slot.endsAt, () => {
      void this.loadAvailability(resourceId);
      onSlotUnavailable?.();
    });
  }
}
