import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-catalog-filters',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-surface p-5 rounded-xl shadow-sm border border-border mb-8">
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-base font-semibold text-text flex items-center gap-2">
          <span>🔍</span> Filter Resources
        </h2>
        @if (hasActiveFilters()) {
          <button
            type="button"
            (click)="resetFilters.emit()"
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
            [ngModel]="searchQuery()"
            (ngModelChange)="filterChange.emit({ field: 'search', value: $event })"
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
            [ngModel]="cityQuery()"
            (ngModelChange)="filterChange.emit({ field: 'city', value: $event })"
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
            [ngModel]="typeQuery()"
            (ngModelChange)="filterChange.emit({ field: 'type', value: $event })"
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
            [ngModel]="capacityQuery()"
            (ngModelChange)="filterChange.emit({ field: 'capacity', value: $event })"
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
            [ngModel]="limitQuery()"
            (ngModelChange)="filterChange.emit({ field: 'limit', value: $event })"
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
  `,
})
export class CatalogFiltersComponent {
  readonly searchQuery = input.required<string>();
  readonly cityQuery = input.required<string>();
  readonly typeQuery = input.required<string>();
  readonly capacityQuery = input.required<string>();
  readonly limitQuery = input.required<string>();
  readonly hasActiveFilters = input.required<boolean>();

  readonly filterChange = output<{
    field: 'search' | 'city' | 'type' | 'capacity' | 'limit';
    value: string | number;
  }>();
  readonly resetFilters = output<void>();
}
