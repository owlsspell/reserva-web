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
        class="bg-surface border border-danger rounded-lg p-4 mb-4 text-text shadow-sm"
      >
        <div class="flex items-start justify-between">
          <div>
            <h3 class="font-semibold text-sm text-danger">{{ error()?.title }}</h3>
            <p class="text-sm mt-1 text-text">{{ error()?.message }}</p>

            @if (error()?.fieldErrors; as fieldErrors) {
              <ul class="mt-2 text-xs list-disc list-inside space-y-1 text-text-muted">
                @for (field of objectKeys(fieldErrors); track field) {
                  @for (err of fieldErrors[field]; track err) {
                    <li>
                      <span class="font-medium text-text">{{ field }}</span
                      >: {{ err }}
                    </li>
                  }
                }
              </ul>
            }
          </div>

          @if (error()?.action; as action) {
            <button
              type="button"
              class="ml-4 px-3 py-1.5 text-xs font-medium bg-[var(--color-danger)] hover:opacity-90 text-white rounded shadow transition-opacity cursor-pointer"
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
