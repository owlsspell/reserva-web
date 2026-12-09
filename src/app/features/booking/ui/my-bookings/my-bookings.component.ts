import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Dialog } from '@angular/cdk/dialog';
import { BookingFacade } from '../../state/booking.facade';
import {
  ConfirmDialogComponent,
  ConfirmDialogData,
} from '../../../../shared/ui/confirm-dialog/confirm-dialog.component';
import { ErrorBannerComponent } from '../../../../shared/ui/error-banner/error-banner.component';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule, ErrorBannerComponent],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-8">
      <h1 class="text-2xl font-bold text-text mb-6">My Bookings</h1>

      @if (facade.error(); as err) {
        <div class="mb-6">
          <app-error-banner [error]="err" />
        </div>
      }

      <!-- Status Filter Tabs -->
      <div class="flex flex-wrap gap-2 mb-6 border-b border-border pb-4">
        @for (status of statuses; track status.value) {
          <button
            type="button"
            class="px-4 py-2 text-sm font-medium rounded-lg transition-colors cursor-pointer"
            [class.bg-primary]="facade.statusFilter() === status.value"
            [class.text-white]="facade.statusFilter() === status.value"
            [class.bg-surface]="facade.statusFilter() !== status.value"
            [class.text-text-muted]="facade.statusFilter() !== status.value"
            [class.hover:bg-surface-hover]="facade.statusFilter() !== status.value"
            (click)="facade.setStatusFilter(status.value)"
          >
            {{ status.label }}
          </button>
        }
      </div>

      @if (facade.loading() && facade.bookings().length === 0) {
        <div class="text-center py-12 text-text-muted">Loading bookings...</div>
      } @else if (facade.bookings().length === 0) {
        <div class="text-center py-12 bg-surface border border-border rounded-xl">
          <p class="text-text-muted">No bookings found for this status.</p>
        </div>
      } @else {
        <div class="grid gap-4">
          @for (booking of facade.bookings(); track booking.id) {
            <div
              class="bg-surface border border-border rounded-xl p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm"
            >
              <div>
                <div class="flex items-center gap-3 mb-2">
                  <span class="font-semibold text-text">Booking #{{ booking.id.slice(0, 8) }}</span>
                  <span
                    class="px-2.5 py-0.5 text-xs font-medium rounded-full uppercase"
                    [class.bg-yellow-100]="booking.status === 'held'"
                    [class.text-yellow-800]="booking.status === 'held'"
                    [class.bg-green-100]="booking.status === 'confirmed'"
                    [class.text-green-800]="booking.status === 'confirmed'"
                    [class.bg-stone-100]="booking.status === 'cancelled'"
                    [class.text-stone-800]="booking.status === 'cancelled'"
                    [class.bg-red-100]="booking.status === 'expired'"
                    [class.text-red-800]="booking.status === 'expired'"
                  >
                    {{ booking.status }}
                  </span>
                </div>
                <p class="text-sm text-text-muted">From: {{ booking.startsAt | date: 'medium' }}</p>
                <p class="text-sm text-text-muted">To: {{ booking.endsAt | date: 'medium' }}</p>
              </div>

              @if (booking.status === 'held' || booking.status === 'confirmed') {
                <button
                  type="button"
                  class="px-4 py-2 text-sm font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                  (click)="openCancelDialog(booking.id)"
                >
                  Cancel Booking
                </button>
              }
            </div>
          }
        </div>

        @if (facade.nextCursor()) {
          <div class="text-center mt-6">
            <button
              type="button"
              class="px-6 py-2.5 text-sm font-medium rounded-lg bg-primary hover:opacity-90 text-white transition-opacity cursor-pointer"
              [disabled]="facade.loading()"
              (click)="facade.loadMore()"
            >
              {{ facade.loading() ? 'Loading...' : 'Load More' }}
            </button>
          </div>
        }
      }
    </div>
  `,
})
export class MyBookingsComponent implements OnInit {
  readonly facade = inject(BookingFacade);
  private readonly dialog = inject(Dialog);

  readonly statuses = [
    { label: 'All', value: 'all' },
    { label: 'Held', value: 'held' },
    { label: 'Confirmed', value: 'confirmed' },
    { label: 'Cancelled', value: 'cancelled' },
    { label: 'Expired', value: 'expired' },
  ];

  ngOnInit(): void {
    this.facade.loadBookings();
  }

  openCancelDialog(bookingId: string): void {
    const dialogRef = this.dialog.open<boolean, ConfirmDialogData>(ConfirmDialogComponent, {
      data: {
        title: 'Cancel Booking',
        message: 'Are you sure you want to cancel this booking/hold? This action cannot be undone.',
        confirmText: 'Yes, Cancel',
        cancelText: 'Keep Booking',
      },
    });

    dialogRef.closed.subscribe((result) => {
      if (result) {
        this.facade.cancelBooking(bookingId);
      }
    });
  }
}
