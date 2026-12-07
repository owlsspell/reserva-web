import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ResourceItem } from '../domain/catalog.model';

@Component({
  selector: 'app-resource-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div
      [routerLink]="['/resources', resource().id]"
      class="flex flex-col justify-between min-h-24 bg-surface rounded-lg shadow p-6 border border-border cursor-pointer hover:border-primary transition-colors"
    >
      <div class="flex justify-between items-start mb-2">
        <h2 class="text-xl font-semibold text-text">
          {{ resource().name }}
        </h2>
        <span
          class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary"
        >
          {{ resource().type }}
        </span>
      </div>
      <p class="text-text-muted text-sm mb-4">
        {{ resource().description }}
      </p>
      <div
        class="flex justify-between items-center text-sm text-text-muted"
      >
        <span>📍 {{ resource().city }}</span>
        <span>👥 Cap: {{ resource().capacity }}</span>
        <span class="font-bold text-text">
          {{ resource().pricePerHour / 100 }} ₴/hr
        </span>
      </div>
    </div>
  `,
})
export class ResourceCardComponent {
  readonly resource = input.required<ResourceItem>();
}
