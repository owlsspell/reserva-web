import { Injectable, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { BookingApi } from '../data-access/booking.api';
import { Booking } from '../domain/booking.model';
import { ErrorPresenter } from '../../../core/errors/error-presenter.service';
import { ApiError } from '../../../core/api/models/api-error';

@Injectable({ providedIn: 'root' })
export class BookingFacade {
  private readonly bookingApi = inject(BookingApi);
  private readonly errorPresenter = inject(ErrorPresenter);

  // UI state
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _currentBooking = signal<Booking | null>(null);
  private readonly _idempotencyKey = signal<string>(crypto.randomUUID());

  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly currentBooking = this._currentBooking.asReadonly();
  readonly idempotencyKey = this._idempotencyKey.asReadonly();

  renewIdempotencyKey(): void {
    this._idempotencyKey.set(crypto.randomUUID());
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
          this._error.set(presented.message);
          if (err instanceof ApiError && err.code === 'SLOT_UNAVAILABLE') {
            onSlotUnavailable?.();
          }
        },
      });
  }
}
