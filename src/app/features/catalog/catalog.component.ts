import { Component, OnInit, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CatalogFacade } from './state/catalog.facade';
import { CatalogFiltersComponent } from './ui/catalog-filters.component';
import { ResourceCardComponent } from './ui/resource-card.component';
import { ErrorBannerComponent } from '../../shared/ui/error-banner/error-banner.component';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, CatalogFiltersComponent, ResourceCardComponent, ErrorBannerComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 py-8">
      <h1 class="text-3xl font-bold tracking-tight text-text mb-6">
        Catalog of Resources
      </h1>

      <app-catalog-filters
        [searchQuery]="searchQuery"
        [cityQuery]="cityQuery"
        [typeQuery]="typeQuery"
        [capacityQuery]="capacityQuery"
        [limitQuery]="limitQuery"
        [hasActiveFilters]="hasActiveFilters"
        (filterChange)="onFilterChange($event.field, $event.value)"
        (resetFilters)="resetFilters()"
      />

      @if (facade.error(); as err) {
        <app-error-banner [error]="err" />
      }

      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        @for (resource of facade.resources(); track resource.id) {
          <app-resource-card [resource]="resource" />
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

