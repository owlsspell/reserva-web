import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
} from '@angular/core';
import { TimeSlot } from '../../domain/booking.model';

@Component({
  selector: 'app-slot-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  standalone: true,
  template: `
    <div
      class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3"
      role="grid"
      aria-label="Available time slots"
    >
      @for (slot of slots(); track slot.startsAt; let idx = $index) {
        <button
          type="button"
          role="gridcell"
          class="px-4 py-3 rounded-lg text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)] flex flex-col items-center justify-center gap-1 border"
          [disabled]="!slot.available"
          [attr.aria-selected]="slot === selectedSlot()"
          [class.bg-[var(--color-primary)]]="slot === selectedSlot() && slot.available"
          [class.text-[var(--color-on-primary)]]="slot === selectedSlot() && slot.available"
          [class.border-transparent]="slot === selectedSlot() && slot.available"
          [class.bg-[var(--color-surface)]]="slot !== selectedSlot() && slot.available"
          [class.text-[var(--color-text)]]="slot !== selectedSlot() && slot.available"
          [class.border-[var(--color-border)]]="slot !== selectedSlot() && slot.available"
          [class.hover:border-[var(--color-primary)]]="slot.available"
          [class.opacity-50]="!slot.available"
          [class.cursor-not-allowed]="!slot.available"
          [class.bg-stone-100]="!slot.available"
          [class.dark:bg-stone-800]="!slot.available"
          [class.text-stone-400]="!slot.available"
          (click)="slot.available && slotSelected.emit(slot)"
          (keydown)="handleKeydown($event, idx)"
        >
          <span class="font-semibold">{{ slot.label }}</span>
          @if (!slot.available) {
            <span class="text-xs text-stone-400 dark:text-stone-500">Booked</span>
          }
        </button>
      }
    </div>
  `,
})
export class SlotGridComponent {
  readonly slots = input.required<TimeSlot[]>();
  readonly selectedSlot = input<TimeSlot | null>(null);
  readonly slotSelected = output<TimeSlot>();

  private readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);

  protected handleKeydown(event: KeyboardEvent, currentIndex: number): void {
    const buttons = Array.from(
      this.elementRef.nativeElement.querySelectorAll('button'),
    ) as HTMLButtonElement[];
    if (buttons.length === 0) return;

    let targetIndex: number;

    switch (event.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        event.preventDefault();
        targetIndex = (currentIndex + 1) % buttons.length;
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        event.preventDefault();
        targetIndex = (currentIndex - 1 + buttons.length) % buttons.length;
        break;
      case 'Home':
        event.preventDefault();
        targetIndex = 0;
        break;
      case 'End':
        event.preventDefault();
        targetIndex = buttons.length - 1;
        break;
      default:
        return;
    }

    buttons[targetIndex]?.focus();
  }
}
