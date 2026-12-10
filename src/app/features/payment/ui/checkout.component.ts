import { Component, inject, input, OnInit, signal, ElementRef, viewChild, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Stripe, StripeElements } from '@stripe/stripe-js';
import { STRIPE } from '../../../core/payment/stripe.token';
import { BookingApi } from '../../booking/data-access/booking.api';
import { ErrorPresenter, PresentedError } from '../../../core/errors/error-presenter.service';
import { ErrorBannerComponent } from '../../../shared/ui/error-banner/error-banner.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ErrorBannerComponent],
  template: `
    <div class="max-w-xl mx-auto p-6 space-y-6">
      <h1 class="text-2xl font-bold text-text">Checkout</h1>

      @if (loading()) {
        <div class="text-center py-12 text-text-muted">Loading payment system...</div>
      }

      @if (error()) {
        <app-error-banner [error]="error()" />
      }

      @if (!loading() && clientSecret()) {
        <div class="space-y-4">
          <div class="p-4 border border-border rounded-lg bg-surface text-text shadow-sm">
            <p class="text-sm text-text-muted">Slot successfully held. Please confirm payment with a test card.</p>
            <div #paymentElementContainer class="my-4"></div>
          </div>

          <button
            (click)="pay()"
            [disabled]="processing()"
            class="w-full py-3 px-4 bg-primary text-on-primary font-medium rounded-lg hover:bg-primary-hover transition disabled:opacity-50 cursor-pointer"
          >
            @if (processing()) {
              Processing payment...
            } @else {
              Pay Now
            }
          </button>
        </div>
      }
    </div>
  `,
})
export class CheckoutComponent implements OnInit {
  readonly bookingId = input.required<string>();

  private readonly stripePromise = inject(STRIPE);
  private readonly bookingApi = inject(BookingApi);
  private readonly errorPresenter = inject(ErrorPresenter);
  private readonly router = inject(Router);

  readonly paymentElementContainer = viewChild<ElementRef<HTMLDivElement>>('paymentElementContainer');

  readonly loading = signal(true);
  readonly processing = signal(false);
  readonly error = signal<PresentedError | null>(null);
  readonly clientSecret = signal<string | null>(null);

  private stripe: Stripe | null = null;
  private elements: StripeElements | null = null;
  private isMounted = false;

  constructor() {
    effect(() => {
      const elements = this.elements;
      const container = this.paymentElementContainer()?.nativeElement;

      if (elements && container && !this.isMounted) {
        this.isMounted = true;
        const paymentElement = elements.create('payment');
        paymentElement.mount(container);
      }
    });
  }

  async ngOnInit() {
    try {
      const idempotencyKey = crypto.randomUUID();

      this.bookingApi.createPaymentIntent(this.bookingId(), idempotencyKey).subscribe({
        next: async (res) => {
          this.stripe = await this.stripePromise;
          if (this.stripe && res.clientSecret) {
            const isDark =
              document.documentElement.getAttribute('data-theme') === 'dark' ||
              (window.matchMedia &&
                window.matchMedia('(prefers-color-scheme: dark)').matches &&
                document.documentElement.getAttribute('data-theme') !== 'light');

            this.elements = this.stripe.elements({
              clientSecret: res.clientSecret,
              appearance: {
                theme: isDark ? 'night' : 'stripe',
                variables: {
                  colorPrimary: isDark ? '#2dd4bf' : '#005a9c',
                  colorBackground: isDark ? '#111a2b' : '#ffffff',
                  colorText: isDark ? '#e6edf7' : '#1b365d',
                  colorDanger: isDark ? '#f87171' : '#b91c1c',
                  fontFamily: 'Inter Variable, system-ui, sans-serif',
                  borderRadius: '10px',
                },
              },
            });
          }
          this.clientSecret.set(res.clientSecret);
          this.loading.set(false);
        },
        error: (err: unknown) => {
          const presented = this.errorPresenter.present(err);
          this.error.set(presented);
          this.loading.set(false);
        },
      });
    } catch (e: unknown) {
      const presented = this.errorPresenter.present(e);
      this.error.set(presented);
      this.loading.set(false);
    }
  }

  async pay() {
    if (!this.stripe || !this.elements) return;

    this.processing.set(true);
    this.error.set(null);

    try {
      const result = await this.stripe.confirmPayment({
        elements: this.elements,
        confirmParams: {
          return_url: `${window.location.origin}/bookings`,
        },
      });

      if (result.error) {
        this.error.set({
          title: 'Payment Failed',
          message: result.error.message || 'Payment failed',
        });
        this.processing.set(false);
      } else {
        this.router.navigate(['/bookings']);
      }
    } catch (e: unknown) {
      const presented = this.errorPresenter.present(e);
      this.error.set(presented);
      this.processing.set(false);
    }
  }
}






