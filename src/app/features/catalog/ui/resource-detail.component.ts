import { SessionStore } from './../../../core/auth/session.store';
import { Component, OnInit, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CatalogFacade } from '../state/catalog.facade';
import { BookingFacade } from '../../booking/state/booking.facade';
import { ErrorBannerComponent } from '../../../shared/ui/error-banner/error-banner.component';
import { DayPickerComponent } from '../../booking/ui/day-picker/day-picker.component';
import { SlotGridComponent } from '../../booking/ui/slot-grid/slot-grid.component';
import { CountdownComponent } from '../../booking/ui/countdown/countdown.component';

@Component({
  selector: 'app-resource-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    ErrorBannerComponent,
    DayPickerComponent,
    SlotGridComponent,
    CountdownComponent,
  ],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-8">
      <div class="mb-6">
        <a
          routerLink="/resources"
          class="text-sm font-medium text-primary hover:text-primary-hover transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          ← Back to Catalog
        </a>
      </div>

      @if (facade.error() || bookingFacade.error()) {
        <app-error-banner [error]="facade.error() ?? bookingFacade.error()" />
      }

      @if (facade.loading() && !resource) {
        <div class="flex justify-center items-center py-16">
          <p class="text-text-muted">Loading resource details...</p>
        </div>
      } @else if (resource; as res) {
        <div class="bg-surface rounded-xl shadow-sm border border-border p-8 mb-8">
          <div class="flex justify-between items-start mb-4">
            <h1 class="text-3xl font-bold text-text">{{ res.name }}</h1>
            <span
              class="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary uppercase"
            >
              {{ res.type }}
            </span>
          </div>

          <p class="text-text-muted text-base mb-6">{{ res.description }}</p>

          <div
            class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-t border-b border-border mb-6"
          >
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">City</span>
              <span class="text-text font-medium">📍 {{ res.city }}</span>
            </div>
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">Capacity</span>
              <span class="text-text font-medium">👥 {{ res.capacity }} people</span>
            </div>
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">Timezone</span>
              <span class="text-text font-medium">🕒 {{ res.timezone }}</span>
            </div>
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">Price</span>
              <span class="font-bold text-primary">{{ res.pricePerHour / 100 }} ₴ / hr</span>
            </div>
          </div>

          <!-- Deferred Booking Section -->
          @defer (on viewport) {
            <div class="mt-8">
              <h3 class="text-xl font-semibold text-text mb-4">Select Date & Time</h3>

              @if (bookingFacade.currentBooking(); as booking) {
                <div class="bg-primary/5 border border-primary/20 rounded-xl p-6 mb-6">
                  <div
                    class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4"
                  >
                    <div>
                      <span
                        class="inline-block px-2.5 py-1 rounded-full text-xs font-semibold bg-primary text-on-primary mb-2"
                      >
                        Slot Held Successfully
                      </span>
                      <h4 class="text-lg font-bold text-text">
                        {{ booking.startsAt | date: 'mediumDate' }} from
                        {{ booking.startsAt | date: 'shortTime' }} to
                        {{ booking.endsAt | date: 'shortTime' }}
                      </h4>
                    </div>
                    @if (booking.holdExpiresAt) {
                      <div
                        class="flex items-center gap-2 bg-surface px-4 py-2 rounded-lg border border-border"
                      >
                        <span class="text-xs text-text-muted">Hold expires in:</span>
                        <app-countdown [expiresAt]="booking.holdExpiresAt" />
                      </div>
                    }
                  </div>
                  <div class="flex gap-3">
                    <a
                      [routerLink]="['/checkout', booking.id]"
                      class="px-4 py-2 bg-primary text-on-primary rounded-lg text-sm font-semibold hover:bg-primary-hover transition-colors"
                    >
                      Proceed to Payment
                    </a>
                    <a
                      routerLink="/bookings"
                      class="px-4 py-2 bg-surface border border-border text-text rounded-lg text-sm font-semibold hover:bg-surface-muted transition-colors"
                    >
                      View My Bookings
                    </a>
                    <button
                      type="button"
                      class="px-4 py-2 bg-surface border border-border text-text rounded-lg text-sm font-semibold hover:bg-surface-muted transition-colors"
                      (click)="bookingFacade.clearCurrentBooking()"
                    >
                      Hold Another Slot
                    </button>
                  </div>
                </div>
              } @else {
                <div class="flex flex-col space-y-6">
                  <app-day-picker
                    [days]="bookingFacade.days()"
                    [selectedDay]="bookingFacade.selectedDay()"
                    (daySelected)="bookingFacade.selectDay($event)"
                  />

                  @if (bookingFacade.selectedDay()) {
                    <app-slot-grid
                      [slots]="bookingFacade.slotsForSelectedDay()"
                      [selectedSlot]="bookingFacade.selectedSlot()"
                      (slotSelected)="bookingFacade.selectSlot($event)"
                    />
                  }

                  @if (bookingFacade.selectedSlot(); as slot) {
                    <div
                      class="flex items-center justify-between bg-surface-muted p-4 rounded-lg border border-border"
                    >
                      <div>
                        <span class="text-xs text-text-muted block">Selected Slot</span>
                        <span class="font-semibold text-text">
                          {{ slot.label }} ({{ slot.startsAt | date: 'mediumDate' }})
                        </span>
                      </div>
                      @if (!this.sessionStore.isAuthenticated()) {
                        <button
                          type="button"
                          class="px-6 py-2.5 bg-primary text-on-primary rounded-lg font-semibold text-sm shadow-sm hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
                          (click)="
                            this.router.navigate(['/login'], {
                              queryParams: { returnUrl: router.url },
                            })
                          "
                        >
                          Log In to Hold Slot
                        </button>
                      } @else {
                        <button
                          type="button"
                          [disabled]="bookingFacade.loading()"
                          class="px-6 py-2.5 bg-primary text-on-primary rounded-lg font-semibold text-sm shadow-sm hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
                          (click)="bookingFacade.holdSelectedSlot(res.id)"
                        >
                          @if (bookingFacade.loading()) {
                            Holding...
                          } @else {
                            Hold Slot
                          }
                        </button>
                      }
                    </div>
                  }
                </div>
              }
            </div>
          } @placeholder {
            <div class="p-6 rounded-lg bg-surface-muted animate-pulse text-text-muted text-sm mt-8">
              Loading availability...
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ResourceDetailComponent implements OnInit {
  readonly id = input.required<string>();
  readonly facade = inject(CatalogFacade);
  readonly bookingFacade = inject(BookingFacade);
  readonly sessionStore = inject(SessionStore);
  readonly router = inject(Router);

  get resource() {
    return this.facade.selectedResource();
  }

  async ngOnInit(): Promise<void> {
    await this.facade.loadResourceDetails(this.id());
    const res = this.resource;
    if (res) {
      void this.bookingFacade.loadAvailability(res.id, res.timezone);
    } else {
      void this.bookingFacade.loadAvailability(this.id());
    }
    this.bookingFacade.clearCurrentBooking();
  }
}
