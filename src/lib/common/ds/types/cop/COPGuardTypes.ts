/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPGuardTypes {
  baseHourlyRate: number;
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  description?: string | null;
  guardTypeId: string;
  holidayRateMultiplier?: number | null;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  name: string;
  overtimeMultiplier?: number | null;
}
