import { Routes } from '@angular/router';
import { NotFoundComponent } from './features/not-found/not-found';
import { LoginComponent } from './features/auth/login.component';
import { RegisterComponent } from './features/auth/register.component';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'resources',
    pathMatch: 'full',
  },
  {
    path: 'resources',
    loadComponent: () =>
      import('./features/catalog/catalog.component').then((m) => m.CatalogComponent),
  },
  {
    path: 'resources/:id',
    loadComponent: () =>
      import('./features/catalog/ui/resource-detail.component').then(
        (m) => m.ResourceDetailComponent,
      ),
  },
  {
    path: 'bookings',
    loadComponent: () =>
      import('./features/booking/ui/my-bookings/my-bookings.component').then(
        (m) => m.MyBookingsComponent,
      ),
    canActivate: [authGuard],
  },
  {
    path: 'checkout/:bookingId',
    loadComponent: () =>
      import('./features/payment/ui/checkout.component').then(
        (m) => m.CheckoutComponent,
      ),
    canActivate: [authGuard],
  },

  {
    path: 'register',
    component: RegisterComponent,
  },
  {
    path: 'login',
    component: LoginComponent,
  },
  {
    path: '**',
    component: NotFoundComponent,
  },
];
