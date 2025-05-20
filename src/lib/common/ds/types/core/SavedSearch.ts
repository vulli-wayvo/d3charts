/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';
import type { Filters } from '@/lib/core/common/ds/types/filter';

export type SavedSearchPayload<T> = {
  filters?: Filters<T>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  custom?: any;
};
export interface SavedSearch<T> {
  createdAt: ISODateString;
  createdBy: string;
  description?: string | null;
  id: string;
  isDefault: boolean;
  isPublic: boolean;
  itemId: string;
  name: string;
  owner: string;
  pageId: string;
  payload: SavedSearchPayload<T>; // jsonb
  updatedAt: ISODateString;
  updatedBy: string;
}
