/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPWorkRequestLocations {
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  locationId: string;
  workRequestId: string;
  workRequestLocationId: string;
}
