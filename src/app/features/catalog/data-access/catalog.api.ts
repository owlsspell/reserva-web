import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { API_BASE_URL } from '../../../core/api/api-base-url.token';
import type { components } from '../../../core/api/generated/schema';
import { ResourceItem, CatalogFilterParams, CatalogListResult } from '../domain/catalog.model';

type ResourceDto = components['schemas']['ResourceDetailsResponseDto'];

@Injectable({ providedIn: 'root' })
export class CatalogApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = inject(API_BASE_URL);

  listResources(filters: CatalogFilterParams = {}): Observable<CatalogListResult> {
    let params = new HttpParams();
    if (filters.type) params = params.set('type', filters.type);
    if (filters.city) params = params.set('city', filters.city);
    if (filters.capacity) params = params.set('minCapacity', filters.capacity.toString());
    if (filters.search) params = params.set('q', filters.search);
    if (filters.cursor) params = params.set('cursor', filters.cursor);
    if (filters.limit) params = params.set('limit', filters.limit.toString());

    return this.http.get<unknown>(`${this.baseUrl}/resources`, { params }).pipe(
      map((res) => {
        const rawObj = res as {
          data?: ResourceDto[];
          nextCursor?: string;
          meta?: { nextCursor?: string };
        };
        const itemsDto = Array.isArray(res) ? res : (rawObj?.data ?? []);
        const nextCursor = rawObj?.nextCursor ?? rawObj?.meta?.nextCursor;
        const items = itemsDto.map((dto) => this.mapToDomain(dto));
        return { items, nextCursor };
      }),
    );
  }

  getResourceDetails(id: string): Observable<ResourceItem> {
    return this.http
      .get<ResourceDto>(`${this.baseUrl}/resources/${id}`)
      .pipe(map((dto) => this.mapToDomain(dto)));
  }

  private mapToDomain(dto: unknown): ResourceItem {
    const item = dto as { props?: ResourceDto } & ResourceDto;
    const p = item.props ?? item;
    return {
      id: p.id,
      name: p.name,
      description: p.description,
      type: p.type,
      capacity: p.capacity,
      city: p.city,
      timezone: p.timezone,
      pricePerHour: p.pricePerHour,
    };
  }
}
