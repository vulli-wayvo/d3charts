/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPClients {
  accountStatus: string;
  clientId: string;
  clientName: string;
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  deactivationDate?: ISODateString | null;
  docusignId?: string | null;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  netsuiteId?: string | null;
  netsuiteProjectId?: string | null;
  reactivationDate?: ISODateString | null;
  tracktikClientId?: string | null;
  ukgClientId: string;
  ukgCustomerNumber: string;
  ukgName: string;
}
