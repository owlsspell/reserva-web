import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PresentedError } from '../../../core/errors/error-presenter.service';

@Component({
  selector: 'app-error-banner',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (error()) {
      <div
        role="alert"
        aria-live="assertive"
        class="bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-800 rounded-lg p-4 mb-4 text-red-900 dark:text-red-200"
      >
        <div class="flex items-start justify-between">
          <div>
            <h3 class="font-semibold text-sm">{{ error()?.title }}</h3>
            <p class="text-sm mt-1">{{ error()?.message }}</p>

            @if (error()?.fieldErrors; as fieldErrors) {
              <ul class="mt-2 text-xs list-disc list-inside space-y-1">
                @for (field of objectKeys(fieldErrors); track field) {
                  @for (err of fieldErrors[field]; track err) {
                    <li><span class="font-medium">{{ field }}</span>: {{ err }}</li>
                  }
                }
              </ul>
            }
          </div>

          @if (error()?.action; as action) {
            <button
              type="button"
              class="ml-4 px-3 py-1.5 text-xs font-medium bg-red-600 hover:bg-red-700 text-white rounded shadow transition-colors"
              (click)="actionClick.emit()"
            >
              {{ action.label }}
            </button>
          }
        </div>
      </div>
    }
  `,
})
export class ErrorBannerComponent {
  readonly error = input<PresentedError | null>(null);
  readonly actionClick = output<void>();

  objectKeys(obj: Record<string, string[]>): string[] {
    return Object.keys(obj);
  }
}
