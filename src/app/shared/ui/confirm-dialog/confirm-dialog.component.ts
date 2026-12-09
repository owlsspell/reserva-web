import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  template: `
    <div
      class="bg-surface border border-border rounded-xl p-6 shadow-xl max-w-md w-full mx-4 focus:outline-none"
      tabindex="-1"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dialog-title"
    >
      <h2 id="dialog-title" class="text-lg font-semibold text-text mb-2">
        {{ data.title }}
      </h2>
      <p class="text-sm text-text-muted mb-6">
        {{ data.message }}
      </p>
      <div class="flex justify-end gap-3">
        <button
          type="button"
          class="px-4 py-2 text-sm font-medium rounded-lg border border-border hover:bg-surface-hover text-text transition-colors cursor-pointer"
          (click)="dialogRef.close(false)"
        >
          {{ data.cancelText || 'Cancel' }}
        </button>
        <button
          type="button"
          class="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:bg-red-700 text-white transition-colors cursor-pointer"
          (click)="dialogRef.close(true)"
        >
          {{ data.confirmText || 'Confirm' }}
        </button>
      </div>
    </div>
  `,
})
export class ConfirmDialogComponent {
  readonly dialogRef = inject(DialogRef<boolean>);
  readonly data: ConfirmDialogData = inject(DIALOG_DATA);
}
