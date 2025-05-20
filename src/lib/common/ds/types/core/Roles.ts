/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface Roles {
  createdAt: ISODateString;
  createdBy: string;
  description?: string | null;
  endDate?: ISODateString | null;
  roleCode: string;
  roleName: string;
  startDate: ISODateString;
  updatedAt: ISODateString;
  updatedBy: string;
}
