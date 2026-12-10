import { InjectionToken } from '@angular/core';
import { loadStripe, Stripe } from '@stripe/stripe-js';

export const STRIPE = new InjectionToken<Promise<Stripe | null>>('STRIPE', {
  factory: () =>
    loadStripe(
      'pk_test_51Uc1i52SaxEIqsnmaycqGBeJSTJAKoeQDccdoTkbMEPDNAI9ewiEQjDRamcKgI4pqrozrQrmWNjtrDp73Ho5z0P800vJRRChar',
    ),
});
