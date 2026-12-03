import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 class="text-6xl font-extrabold text-stone-900 dark:text-stone-100 mb-4">404</h1>
      <p class="text-lg text-stone-600 dark:text-stone-400 mb-8">Oops! The page you are looking for does not exist.</p>
      <a routerLink="/" class="px-5 py-2.5 rounded-lg bg-stone-900 text-white dark:bg-stone-100 dark:text-stone-900 font-medium hover:opacity-90 transition-opacity">
        Back to Home
      </a>
    </main>
  `,
})
export class NotFoundComponent {}
