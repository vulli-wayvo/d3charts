/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPContacts {
  accountStatus: string;
  contactId: string;
  contactType: string;
  createdBy: number;
  creationDate: ISODateString;
  email: string;
  firstName: string;
  isPrimaryContact: boolean;
  lastName: string;
  lastUpdateDate: ISODateString;
  lastUpdatedBy: number;
  phoneNumber?: string | null;
  referenceId: string;
  referenceType: string;
}
