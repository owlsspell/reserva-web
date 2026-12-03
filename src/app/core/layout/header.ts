import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-6 py-4 flex items-center justify-between">
      <a routerLink="/" class="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
        Reserva
      </a>
      <nav class="flex items-center gap-4 text-sm font-medium text-stone-600 dark:text-stone-400">
        <a routerLink="/" class="hover:text-stone-900 dark:hover:text-stone-100 transition-colors">Catalog</a>
        <a routerLink="/bookings" class="hover:text-stone-900 dark:hover:text-stone-100 transition-colors">My Bookings</a>
      </nav>
    </header>
  `,
})
export class HeaderComponent {}
