/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString, ISOTimeString } from '@/lib/core/common/ds/types/DataSource';

export interface COPWorkRequestShifts {
  affiliateBillRate?: number | null;
  clientBillRate?: number | null;
  createdBy: number;
  creationDate: ISODateString;
  dayOfWeek: string;
  endTime: ISOTimeString;
  guardsRequired: number;
  isHolidayShift: boolean;
  lastUpdateDate: ISODateString;
  lastUpdatedBy: number;
  shiftDate?: ISODateString | null;
  shiftId: string;
  startTime: ISOTimeString;
  workRequestId: string;
}
