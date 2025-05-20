/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPAffiliateDetailsV {
  accountStatus?: string | null;
  activeContacts?: number | null;
  affiliateId?: string | null;
  affiliateName?: string | null;
  bidAcceptanceRate?: number | null;
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  docusignId?: string | null;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  netTerms?: number | null;
  operatingStates?: string | null;
  primaryContactEmail?: string | null;
  primaryContactName?: string | null;
  successfulWorkRequestsBid?: number | null;
  supportedGuardTypes?: string | null;
  totalContacts?: number | null;
  totalGuardTypes?: number | null;
  totalOperatingStates?: number | null;
  totalWorkRequestsBid?: number | null;
}
