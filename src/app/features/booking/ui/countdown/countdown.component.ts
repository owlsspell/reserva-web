import {
  Component,
  ChangeDetectionStrategy,
  input,
  output,
  inject,
  signal,
  computed,
  DestroyRef,
  OnInit,
} from '@angular/core';
import { Clock } from '../../../../core/time/clock.service';

@Component({
  selector: 'app-countdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors border"
      [style.background-color]="statusBg()"
      [style.color]="statusColor()"
      [style.border-color]="statusBorder()"
      [attr.aria-live]="ariaLive()"
    >
      <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <span class="tabular-nums font-semibold">{{ formattedTime() }}</span>
    </div>
  `,
})
export class CountdownComponent implements OnInit {
  private readonly clock = inject(Clock);
  private readonly destroyRef = inject(DestroyRef);

  readonly expiresAt = input.required<string>();
  readonly expired = output<void>();

  private readonly remainingMs = signal<number>(0);

  readonly formattedTime = computed(() => {
    const ms = Math.max(0, this.remainingMs());
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  });

  readonly status = computed(() => {
    const ms = this.remainingMs();
    if (ms <= 60000) return 'danger'; // < 1 min
    if (ms <= 180000) return 'warning'; // < 3 min
    return 'safe';
  });

  readonly statusBg = computed(() => {
    const s = this.status();
    if (s === 'warning') return 'var(--color-hold-bg)';
    return 'var(--color-surface)';
  });

  readonly statusColor = computed(() => {
    const s = this.status();
    if (s === 'warning') return 'var(--color-hold)';
    if (s === 'danger') return 'var(--color-danger)';
    return 'var(--color-text)';
  });

  readonly statusBorder = computed(() => {
    const s = this.status();
    if (s === 'warning') return 'var(--color-hold)';
    if (s === 'danger') return 'var(--color-danger)';
    return 'var(--color-border)';
  });

  readonly ariaLive = computed(() => {
    const ms = this.remainingMs();
    if (ms <= 0) return 'assertive';
    return 'polite';
  });

  ngOnInit(): void {
    const targetTime = new Date(this.expiresAt()).getTime();
    const update = () => {
      const now = this.clock.nowTimestamp();
      const diff = targetTime - now;
      this.remainingMs.set(diff);

      if (diff <= 0) {
        this.expired.emit();
        if (timer) clearInterval(timer);
      }
    };

    update();
    const timer = setInterval(update, 1000);
    this.destroyRef.onDestroy(() => clearInterval(timer));
  }
}

