import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header
      class="border-b border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 px-6 py-4 flex items-center justify-between"
    >
      <a routerLink="/" class="text-xl font-bold tracking-tight text-stone-900 dark:text-stone-100">
        Reserva
      </a>
      <nav class="flex items-center gap-6 text-sm font-medium text-stone-600 dark:text-stone-400">
        <a routerLink="/" class="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
          >Catalog</a
        >
        <a
          routerLink="/bookings"
          class="hover:text-stone-900 dark:hover:text-stone-100 transition-colors"
          >My Bookings</a
        >
        <button
          (click)="themeService.toggleTheme()"
          class="cursor-pointer p-2 rounded-lg border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-stone-700 dark:text-stone-300"
          [attr.aria-label]="
            'Switch to ' + (themeService.currentTheme() === 'light' ? 'dark' : 'light') + ' theme'
          "
        >
          @if (themeService.currentTheme() === 'light') {
            🌙
          } @else {
            ☀️
          }
        </button>
      </nav>
    </header>
  `,
})
export class HeaderComponent {
  protected readonly themeService = inject(ThemeService);
}
