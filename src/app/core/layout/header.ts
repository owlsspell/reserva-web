import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ThemeService } from './theme.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header
      class="border-b border-border bg-surface px-6 py-4 flex items-center justify-between"
    >
      <a routerLink="/" class="text-xl font-bold tracking-tight text-text">
        Reserva
      </a>
      <nav class="flex items-center gap-6 text-sm font-medium text-text-muted">
        <a routerLink="/" class="hover:text-text transition-colors"
          >Catalog</a
        >
        <a
          routerLink="/bookings"
          class="hover:text-text transition-colors"
          >My Bookings</a
        >
        <button
          (click)="themeService.toggleTheme()"
          class="cursor-pointer p-2 rounded-lg border border-border hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors text-text"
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

