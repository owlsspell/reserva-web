import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-day-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: `
    <div
      class="flex items-center gap-2 overflow-x-auto py-2"
      role="region"
      aria-label="Day selection"
    >
      @for (day of days(); track day) {
        <button
          type="button"
          class="px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)]"
          [class.bg-[var(--color-primary)]]="day === selectedDay()"
          [class.text-[var(--color-on-primary)]]="day === selectedDay()"
          [class.bg-[var(--color-surface)]]="day !== selectedDay()"
          [class.text-[var(--color-text)]]="day !== selectedDay()"
          [class.border]="day !== selectedDay()"
          [class.border-[var(--color-border)]]="day !== selectedDay()"
          [class.hover:border-[var(--color-primary)]]="day !== selectedDay()"
          [attr.aria-selected]="day === selectedDay()"
          (click)="daySelected.emit(day)"
        >
          {{ day }}
        </button>
      }
    </div>
  `,
})
export class DayPickerComponent {
  readonly days = input.required<string[]>();
  readonly selectedDay = input<string | null>(null);
  readonly daySelected = output<string>();
}
