/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPAffiliates {
  accountStatus: string;
  affiliateId: string;
  affiliateName: string;
  bidAcceptanceRate?: number | null;
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  docusignId?: string | null;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  netTerms?: number | null;
  successfulWorkRequestsBid?: number | null;
  totalWorkRequestsBid?: number | null;
}
