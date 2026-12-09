import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { SessionStore } from '../../core/auth/session.store';
import { ErrorPresenter } from '../../core/errors/error-presenter.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <div class="max-w-md mx-auto mt-12 p-6 bg-surface rounded-xl shadow-md border border-border">
      <h2 class="text-2xl font-bold mb-6 text-text">Create an Account</h2>

      @if (errorMessage()) {
        <div class="mb-4 p-3 bg-danger/15 text-danger border border-danger/30 rounded-lg text-sm" role="alert">
          {{ errorMessage() }}
        </div>
      }

      <form [formGroup]="form" (ngSubmit)="onSubmit()" class="space-y-4">
        <div>
          <label
            for="reg-name"
            class="block text-sm font-medium text-text-muted mb-1"
            >Full Name</label
          >
          <input
            id="reg-name"
            type="text"
            formControlName="name"
            class="w-full px-3 py-2 border border-border rounded-lg bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          />
        </div>

        <div>
          <label
            for="reg-email"
            class="block text-sm font-medium text-text-muted mb-1"
            >Email</label
          >
          <input
            id="reg-email"
            type="email"
            formControlName="email"
            class="w-full px-3 py-2 border border-border rounded-lg bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          />
        </div>

        <div>
          <label
            for="reg-password"
            class="block text-sm font-medium text-text-muted mb-1"
            >Password</label
          >
          <input
            id="reg-password"
            type="password"
            formControlName="password"
            class="w-full px-3 py-2 border border-border rounded-lg bg-surface text-text focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary transition-colors text-sm"
          />
        </div>

        <button
          type="submit"
          [disabled]="form.invalid || isLoading()"
          class="w-full py-2.5 px-4 bg-primary text-on-primary rounded-lg font-semibold text-sm shadow-sm hover:bg-primary-hover disabled:opacity-50 transition-colors cursor-pointer"
        >
          @if (isLoading()) {
            Creating account...
          } @else {
            Register
          }
        </button>
      </form>

      <p class="mt-4 text-sm text-center text-text-muted">
        Already have an account? <a routerLink="/login" class="text-primary hover:underline font-medium">Sign In</a>
      </p>
    </div>
  `,
})
export class RegisterComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly sessionStore = inject(SessionStore);
  private readonly router = inject(Router);
  private readonly errorPresenter = inject(ErrorPresenter);

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);

  readonly form = this.fb.group({
    name: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  async onSubmit(): Promise<void> {
    if (this.form.invalid || this.isLoading()) return;

    this.isLoading.set(true);
    this.errorMessage.set(null);

    try {
      await this.sessionStore.register(this.form.getRawValue());
      await this.router.navigate(['/resources']);
    } catch (err) {
      const presented = this.errorPresenter.present(err);
      this.errorMessage.set(presented.message);
    } finally {
      this.isLoading.set(false);
    }
  }
}
