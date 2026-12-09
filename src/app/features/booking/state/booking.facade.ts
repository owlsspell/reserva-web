import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { BookingApi } from '../data-access/booking.api';
import { Booking } from '../domain/booking.model';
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

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly currentBooking = this._currentBooking.asReadonly();
  readonly bookings = this._bookings.asReadonly();
  readonly statusFilter = this._statusFilter.asReadonly();
  readonly idempotencyKey = this._idempotencyKey.asReadonly();

  renewIdempotencyKey(): void {
    this._idempotencyKey.set(crypto.randomUUID());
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
}
