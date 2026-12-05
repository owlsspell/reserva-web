import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { CatalogFacade } from './state/catalog.facade';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold tracking-tight text-neutral-900 dark:text-neutral-100 mb-6">
        Catalog of Resources
      </h1>

      @if (facade.loading()) {
        <div class="flex justify-center items-center py-12">
          <p class="text-neutral-500">Loading resources...</p>
        </div>
      }

      @if (facade.error()) {
        <div class="p-4 mb-4 bg-red-50 text-red-700 rounded-md border border-red-200" role="alert">
          {{ facade.error() }}
        </div>
      }

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (resource of facade.resources(); track resource.id) {
          <div class="bg-white dark:bg-neutral-800 rounded-lg shadow p-6 border border-neutral-200 dark:border-neutral-700">
            <div class="flex justify-between items-start mb-2">
              <h2 class="text-xl font-semibold text-neutral-900 dark:text-neutral-100">
                {{ resource.name }}
              </h2>
              <span class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                {{ resource.type }}
              </span>
            </div>
            <p class="text-neutral-600 dark:text-neutral-300 text-sm mb-4">
              {{ resource.description }}
            </p>
            <div class="flex justify-between items-center text-sm text-neutral-500 dark:text-neutral-400">
              <span>📍 {{ resource.city }}</span>
              <span>👥 Cap: {{ resource.capacity }}</span>
              <span class="font-bold text-neutral-900 dark:text-neutral-100">
                {{ resource.pricePerHour / 100 }} ₴/hr
              </span>
            </div>
          </div>
        } @empty {
          @if (!facade.loading()) {
            <div class="col-span-full text-center py-12 text-neutral-500">
              No resources found.
            </div>
          }
        }
      </div>
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  readonly facade = inject(CatalogFacade);
  private readonly platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      void this.facade.loadResources();
    }
  }
}

