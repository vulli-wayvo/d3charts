/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface WVSpendDetailsVw {
  accrualProfile?: string | null;
  billRates?: number | null;
  costCentersSystemId?: string | null;
  costRates?: number | null;
  counterDate?: ISODateString | null;
  counterHours?: string | null;
  counterName?: string | null;
  customerName?: string | null;
  customerNumber?: string | null;
  dateHired?: ISODateString | null;
  employeeId?: string | null;
  employeeStatus?: string | null;
  fullName?: string | null;
  lastDayPaid?: ISODateString | null;
  payType?: string | null;
  region?: string | null;
  replace?: number | null;
  scheduleFlag?: string | null;
  siteName?: string | null;
  state?: string | null;
  timesheetProfile?: string | null;
  totalBillAmount?: number | null;
  totalCostAmount?: number | null;
}
