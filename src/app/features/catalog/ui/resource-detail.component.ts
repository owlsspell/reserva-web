import { Component, OnInit, inject, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CatalogFacade } from '../state/catalog.facade';
import { ErrorBannerComponent } from '../../../shared/ui/error-banner/error-banner.component';

@Component({
  selector: 'app-resource-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, ErrorBannerComponent],
  template: `
    <div class="max-w-4xl mx-auto px-4 py-8">
      <div class="mb-6">
        <a
          routerLink="/resources"
          class="text-sm font-medium text-primary hover:text-primary-hover transition-colors inline-flex items-center gap-1 cursor-pointer"
        >
          ← Back to Catalog
        </a>
      </div>

      @if (facade.error(); as err) {
        <app-error-banner [error]="err" />
      }

      @if (facade.loading() && !resource) {
        <div class="flex justify-center items-center py-16">
          <p class="text-text-muted">Loading resource details...</p>
        </div>
      } @else if (resource; as res) {
        <div class="bg-surface rounded-xl shadow-sm border border-border p-8 mb-8">
          <div class="flex justify-between items-start mb-4">
            <h1 class="text-3xl font-bold text-text">{{ res.name }}</h1>
            <span
              class="px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary uppercase"
            >
              {{ res.type }}
            </span>
          </div>

          <p class="text-text-muted text-base mb-6">{{ res.description }}</p>

          <div
            class="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-t border-b border-border mb-6"
          >
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">City</span>
              <span class="text-text font-medium">📍 {{ res.city }}</span>
            </div>
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">Capacity</span>
              <span class="text-text font-medium">👥 {{ res.capacity }} people</span>
            </div>
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">Timezone</span>
              <span class="text-text font-medium">🕒 {{ res.timezone }}</span>
            </div>
            <div>
              <span class="block text-xs font-semibold text-text-muted uppercase">Price</span>
              <span class="font-bold text-primary">{{ res.pricePerHour / 100 }} ₴ / hr</span>
            </div>
          </div>

          <!-- Deferred view -->
          @defer (on viewport) {
            <div class="bg-surface-muted p-6 rounded-lg border border-border">
              <h3 class="text-lg font-semibold text-text mb-2">Booking Information</h3>
              <p class="text-text-muted text-sm">
                This resource is fully available for reservations. Pick your desired date and time
                slots in the upcoming steps.
              </p>
            </div>
          } @placeholder {
            <div class="p-6 rounded-lg bg-surface-muted animate-pulse text-text-muted text-sm">
              Loading booking info...
            </div>
          }
        </div>
      }
    </div>
  `,
})
export class ResourceDetailComponent implements OnInit {
  readonly id = input.required<string>();
  readonly facade = inject(CatalogFacade);

  get resource() {
    return this.facade.selectedResource();
  }

  ngOnInit(): void {
    void this.facade.loadResourceDetails(this.id());
  }
}

