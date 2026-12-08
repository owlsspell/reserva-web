import { Injectable, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { CatalogApi } from '../data-access/catalog.api';
import { ResourceItem, CatalogFilterParams, CatalogListResult } from '../domain/catalog.model';
import { ErrorPresenter, PresentedError } from '../../../core/errors/error-presenter.service';

@Injectable({ providedIn: 'root' })
export class CatalogFacade {
  private readonly catalogApi = inject(CatalogApi);
  private readonly errorPresenter = inject(ErrorPresenter);

  // Private state signals
  private readonly _resources = signal<ResourceItem[]>([]);
  private readonly _selectedResource = signal<ResourceItem | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<PresentedError | null>(null);
  private readonly _filters = signal<CatalogFilterParams>({});
  private readonly _nextCursor = signal<string | null>(null);

  // Public readonly computed signals
  readonly resources = this._resources.asReadonly();
  readonly selectedResource = this._selectedResource.asReadonly();
  readonly loading = this._loading.asReadonly();
  readonly error = this._error.asReadonly();
  readonly filters = this._filters.asReadonly();
  readonly nextCursor = this._nextCursor.asReadonly();

  async loadResources(filters?: CatalogFilterParams, append = false): Promise<void> {
    if (filters) {
      this._filters.set(filters);
    }

    const currentFilters = { ...this._filters() };
    if (append && this._nextCursor()) {
      currentFilters.cursor = this._nextCursor() ?? undefined;
    } else if (!append) {
      delete currentFilters.cursor;
    }

    this._loading.set(true);
    this._error.set(null);

    try {
      const result: CatalogListResult = await firstValueFrom(
        this.catalogApi.listResources(currentFilters),
      );
      if (append) {
        this._resources.update((current) => [...current, ...result.items]);
      } else {
        this._resources.set(result.items);
      }
      this._nextCursor.set(result.nextCursor ?? null);
    } catch (err: unknown) {
      const presented = this.errorPresenter.present(err);
      this._error.set(presented);
    } finally {
      this._loading.set(false);
    }
  }

  async loadResourceDetails(id: string): Promise<void> {
    this._loading.set(true);
    this._error.set(null);
    try {
      const resource = await firstValueFrom(this.catalogApi.getResourceDetails(id));
      this._selectedResource.set(resource);
    } catch (err: unknown) {
      const presented = this.errorPresenter.present(err);
      this._error.set(presented);
    } finally {
      this._loading.set(false);
    }
  }

  async loadMore(): Promise<void> {
    if (this._loading() || !this._nextCursor()) return;
    await this.loadResources(undefined, true);
  }

  updateFilters(newFilters: Partial<CatalogFilterParams>): void {
    this._filters.update((current) => ({ ...current, ...newFilters, cursor: undefined }));
    void this.loadResources(this._filters(), false);
  }
}
