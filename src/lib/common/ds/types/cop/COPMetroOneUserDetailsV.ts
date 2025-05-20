/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateTimeString } from '@/lib/core/common/ds/types/DataSource';

export interface COPMetroOneUserDetailsV {
  badge?: string | null;
  costCenter?: string | null;
  createdBy?: number | null;
  creationDate?: ISODateTimeString | null;
  email?: string | null;
  employeeId?: number | null;
  employeeStatus?: string | null;
  firstName?: string | null;
  fullName?: string | null;
  jobTitle?: string | null;
  lastName?: string | null;
  lastUpdateDate?: ISODateTimeString | null;
  lastUpdatedBy?: number | null;
  managerName?: string | null;
  phoneNumber?: string | null;
  region?: string | null;
  roles?: unknown | null; // ARRAY
  state?: string | null;
  systemStatus?: string | null;
  userId?: number | null;
}
