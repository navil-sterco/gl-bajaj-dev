export interface PlacementRecord {
  id?: number | string;
  name?: string;
  image?: string | null;
  alt?: string | null;
  batch?: number | string;
  package?: number | string | null;
  course?: string | null;
  logo_image?: string | null;
  logo_alt?: string | null;
}

export interface PlacementBatch {
  batch: number | string;
  placements: PlacementRecord[];
  pagination?: {
    current_page?: number;
    last_page?: number;
  };
}

export interface PlacementApiResponse {
  status: boolean;
  placement: PlacementBatch[];
}
