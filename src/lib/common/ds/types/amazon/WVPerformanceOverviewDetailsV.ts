/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface WVPerformanceOverviewDetailsV {
  billedOt?: number | null;
  counterHours?: number | null;
  customerName?: string | null;
  darkHours?: number | null;
  counterDate: ISODateString;
  region: string;
  siteName: string;
  state: string;
  workedOt?: number | null;
  nbot?: number | null;
  hoursWorkedNonNBOT?: number | null;
  nbotPct?: number | null;
  fillRate?: number | null;
}
