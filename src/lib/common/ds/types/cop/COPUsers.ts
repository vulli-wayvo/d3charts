/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPUsers {
  accountStatus: string;
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  email: string;
  firstName: string;
  lastName: string;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  passwordHash: string;
  phoneNumber?: string | null;
  region: string;
  roles: unknown; // ARRAY
  userId: number;
}
