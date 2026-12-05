import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CatalogApi } from '../data-access/catalog.api';
import { ResourceItem, CatalogFilterParams } from '../domain/catalog.model';
import { ErrorPresenter } from '../../../core/errors/error-presenter.service';

@Injectable({ providedIn: 'root' })
export class CatalogFacade {
  private readonly catalogApi = inject(CatalogApi);
  private readonly errorPresenter = inject(ErrorPresenter);

  // Private state signals
  private readonly _resources = signal<ResourceItem[]>([]);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);
  private readonly _filters = signal<CatalogFilterParams>({});

  // Public readonly computed signals
  readonly resources = this._resources.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly filters = this._filters.asReadonly();

  async loadResources(filters?: CatalogFilterParams): Promise<void> {
    if (filters) {
      this._filters.set(filters);
    }

    this._loading.set(true);
    this._error.set(null);

    try {
      const items = await firstValueFrom(this.catalogApi.listResources(this._filters()));
      this._resources.set(items);
    } catch (err: unknown) {
      const presented = this.errorPresenter.present(err);
      this._error.set(presented.message);
    } finally {
      this._loading.set(false);
    }
  }

  updateFilters(newFilters: Partial<CatalogFilterParams>): void {
    this._filters.update((current) => ({ ...current, ...newFilters }));
    void this.loadResources();
  }
}
