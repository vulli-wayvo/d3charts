/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface ARAging {
  amountPaid?: number | null;
  approvalStatusName?: string | null;
  costFullName?: string | null;
  currentDate?: ISODateString | null;
  customerName?: string | null;
  customerNumber?: string | null;
  counterDate?: ISODateString | null;
  endDate?: ISODateString | null;
  entityId?: string | null;
  locationId?: string | null;
  noOfDays?: number | null;
  periodName?: string | null;
  region?: string | null;
  siteName?: string | null;
  startDate?: ISODateString | null;
  state?: string | null;
  status?: string | null;
  termsName?: string | null;
  tranDate?: ISODateString | null;
  tranId?: string | null;
}
