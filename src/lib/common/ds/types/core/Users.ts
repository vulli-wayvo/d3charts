/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface Users {
  apiKey?: string | null;
  apiSecret?: string | null;
  createdAt: ISODateString;
  createdBy: string;
  displayName: string;
  email: string;
  endDate?: ISODateString | null;
  failedLoginAttempts: number;
  ipAddress?: string | null;
  lastFailedLogin?: ISODateString | null;
  lastFailedLoginIpAddress?: string | null;
  lastLogin?: ISODateString | null;
  lastPasswordReset?: ISODateString | null;
  lastPasswordResetBy?: string | null;
  lastPasswordResetIpAddress?: string | null;
  locationName?: string | null;
  locked: boolean;
  passwordHash: string;
  picture?: string | null;
  previousPasswordHashes: unknown; // jsonb
  settings: unknown; // jsonb
  startDate: ISODateString;
  updatedAt: ISODateString;
  updatedBy: string;
  userId?: number | null;
  userName: string;
}
