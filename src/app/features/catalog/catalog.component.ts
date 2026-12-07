import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CatalogFacade } from './state/catalog.facade';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold tracking-tight text-text mb-6">
        Catalog of Resources
      </h1>

      <!-- Filters Section -->
      <div
        class="bg-surface p-5 rounded-xl shadow-sm border border-border mb-8"
      >
        <div class="flex justify-between items-center mb-4">
          <h2
            class="text-base font-semibold text-text flex items-center gap-2"
          >
            <span>🔍</span> Filter Resources
          </h2>
          @if (hasActiveFilters) {
            <button
              type="button"
              (click)="resetFilters()"
              class="text-xs font-medium text-primary hover:text-primary-hover transition-colors underline cursor-pointer"
            >
              Clear all filters
            </button>
          }
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4 items-end">
          <div class="sm:col-span-2 lg:col-span-2 xl:col-span-1">
            <label
              for="search"
              class="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1"
              >Search</label
            >
            <input
              id="search"
              type="text"
              [ngModel]="searchQuery"
              (ngModelChange)="onFilterChange('search', $event)"
              placeholder="Search by name..."
              class="w-full px-3 py-2 border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-surface text-text text-sm transition-colors"
            />
          </div>
          <div>
            <label
              for="city"
              class="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1"
              >City</label
            >
            <input
              id="city"
              type="text"
              [ngModel]="cityQuery"
              (ngModelChange)="onFilterChange('city', $event)"
              placeholder="Filter by city..."
              class="w-full px-3 py-2 border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-surface text-text text-sm transition-colors"
            />
          </div>
          <div>
            <label
              for="type"
              class="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1"
              >Type</label
            >
            <select
              id="type"
              [ngModel]="typeQuery"
              (ngModelChange)="onFilterChange('type', $event)"
              class="w-full px-3 py-2 border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-surface text-text text-sm transition-colors"
            >
              <option value="">All Types</option>
              <option value="room">Room</option>
              <option value="desk">Desk</option>
              <option value="court">Court</option>
            </select>
          </div>
          <div>
            <label
              for="capacity"
              class="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1"
              >Min Capacity</label
            >
            <input
              id="capacity"
              type="number"
              min="1"
              [ngModel]="capacityQuery"
              (ngModelChange)="onFilterChange('capacity', $event)"
              placeholder="Min capacity..."
              class="w-full px-3 py-2 border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-surface text-text text-sm transition-colors"
            />
          </div>
          <div>
            <label
              for="limit"
              class="block text-xs font-semibold text-text-muted uppercase tracking-wider mb-1"
              >Per Page</label
            >
            <select
              id="limit"
              [ngModel]="limitQuery"
              (ngModelChange)="onFilterChange('limit', $event)"
              class="w-full px-3 py-2 border border-border rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary bg-surface text-text text-sm transition-colors"
            >
              <option value="5">5</option>
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
        </div>
      </div>

      @if (facade.error()) {
        <div class="p-4 mb-4 bg-red-50 text-red-700 rounded-md border border-red-200" role="alert">
          {{ facade.error() }}
        </div>
      }

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (resource of facade.resources(); track resource.id) {
          <div
            [routerLink]="['/resources', resource.id]"
            class="flex flex-col justify-between min-h-24 bg-surface rounded-lg shadow p-6 border border-border cursor-pointer hover:border-primary transition-colors"
          >
            <div class="flex justify-between items-start mb-2">
              <h2 class="text-xl font-semibold text-text">
                {{ resource.name }}
              </h2>
              <span
                class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary"
              >
                {{ resource.type }}
              </span>
            </div>
            <p class="text-text-muted text-sm mb-4">
              {{ resource.description }}
            </p>
            <div
              class="flex justify-between items-center text-sm text-text-muted"
            >
              <span>📍 {{ resource.city }}</span>
              <span>👥 Cap: {{ resource.capacity }}</span>
              <span class="font-bold text-text">
                {{ resource.pricePerHour / 100 }} ₴/hr
              </span>
            </div>
          </div>
        } @empty {
          @if (!facade.nextCursor() && facade.resources().length > 0 && !facade.loading()) {
            <div class="col-span-full text-center py-12 text-text-muted">No resources found.</div>
          }
        }
      </div>

      @if (facade.loading()) {
        <div class="flex justify-center items-center py-12">
          <p class="text-text-muted">Loading resources...</p>
        </div>
      }

      @if (facade.nextCursor() && !facade.loading()) {
        <div class="flex justify-center mt-8">
          <button
            type="button"
            (click)="loadMore()"
            class="px-6 py-2 bg-primary font-medium text-on-primary rounded-md shadow hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary cursor-pointer transition-colors"
          >
            Load More
          </button>
        </div>
      }
    </div>
  `,
})
export class CatalogComponent implements OnInit {
  readonly facade = inject(CatalogFacade);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly platformId = inject(PLATFORM_ID);

  searchQuery = '';
  cityQuery = '';
  typeQuery = '';
  capacityQuery = '1';
  limitQuery = '20';
  private searchTimeout: ReturnType<typeof setTimeout> | null = null;

  get hasActiveFilters(): boolean {
    return !!(
      this.searchQuery ||
      this.cityQuery ||
      this.typeQuery ||
      this.capacityQuery !== '1' ||
      this.limitQuery !== '20'
    );
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.route.queryParamMap.subscribe((params) => {
        const search = params.get('search') ?? undefined;
        const city = params.get('city') ?? undefined;
        const type = params.get('type') ?? undefined;
        const capacityStr = params.get('capacity') ?? '1';
        const limitStr = params.get('limit') ?? '20';

        this.searchQuery = search ?? '';
        this.cityQuery = city ?? '';
        this.typeQuery = type ?? '';
        this.capacityQuery = capacityStr ?? '';
        this.limitQuery = limitStr;

        const capacity = capacityStr ? Number(capacityStr) : 1;
        const limit = limitStr ? Number(limitStr) : 20;
        void this.facade.loadResources({
          search,
          city,
          type,
          capacity: capacity === 1 ? undefined : capacity,
          limit: limit === 20 ? undefined : limit,
        });
      });
    }
  }

  onFilterChange(
    field: 'search' | 'city' | 'type' | 'capacity' | 'limit',
    value: string | number,
  ): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }

    if (field === 'search') this.searchQuery = String(value);
    if (field === 'city') this.cityQuery = String(value);
    if (field === 'type') this.typeQuery = String(value);
    if (field === 'capacity') this.capacityQuery = String(value);
    if (field === 'limit') this.limitQuery = String(value);

    this.searchTimeout = setTimeout(() => {
      const currentParams = {
        search: this.searchQuery || undefined,
        city: this.cityQuery || undefined,
        type: this.typeQuery || undefined,
        capacity: this.capacityQuery && this.capacityQuery !== '1' ? this.capacityQuery : undefined,
        limit: this.limitQuery && this.limitQuery !== '20' ? this.limitQuery : undefined,
      };

      void this.router.navigate([], {
        relativeTo: this.route,
        queryParams: currentParams,
        queryParamsHandling: 'merge',
      });
    }, 300);
  }

  resetFilters(): void {
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchQuery = '';
    this.cityQuery = '';
    this.typeQuery = '';
    this.capacityQuery = '1';
    this.limitQuery = '20';

    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        search: null,
        city: null,
        type: null,
        capacity: null,
        limit: null,
      },
      queryParamsHandling: 'merge',
    });
  }

  loadMore(): void {
    void this.facade.loadMore();
  }
}
