export interface ResourceItem {
  id: string;
  name: string;
  description: string;
  type: string;
  capacity: number;
  city: string;
  timezone: string;
  pricePerHour: number;
}

export interface CatalogFilterParams {
  type?: string;
  city?: string;
  capacity?: number;
  search?: string;
  cursor?: string;
  limit?: number;
}

export interface CatalogListResult {
  items: ResourceItem[];
  nextCursor?: string;
}

