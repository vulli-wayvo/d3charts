/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { COPAffiliates } from '@/lib/common/ds/types/cop/COPAffiliates';

export const COPAffiliatesDS: DataSource<COPAffiliates> = {
  ...DefaultDataSource,
  id: 'COPAffiliates',
  tableName: 'cop_affiliates',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'accountStatus',
      name: 'Account Status',
      type: 'Text',
      column: 'account_status',
      maxLength: 20,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'affiliateId',
      name: 'Affiliate Id',
      type: 'Text',
      column: 'affiliate_id',
      maxLength: 40,
      primary: true,

      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'affiliateName',
      name: 'Affiliate Name',
      type: 'Text',
      column: 'affiliate_name',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'bidAcceptanceRate',
      name: 'Bid Acceptance Rate',
      type: 'Number',
      column: 'bid_acceptance_rate',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'createdBy',
      name: 'Created By',
      type: 'Number',
      column: 'created_by',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'creationDate',
      name: 'Creation Date',
      type: 'Date',
      column: 'creation_date',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'docusignId',
      name: 'Docusign Id',
      type: 'Text',
      column: 'docusign_id',
      maxLength: 50,
    },
    {
      ...DefaultAttribute,
      code: 'lastUpdateDate',
      name: 'Last Update Date',
      type: 'Date',
      column: 'last_update_date',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'lastUpdatedBy',
      name: 'Last Updated By',
      type: 'Number',
      column: 'last_updated_by',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'netTerms',
      name: 'Net Terms',
      type: 'Number',
      column: 'net_terms',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'successfulWorkRequestsBid',
      name: 'Successful Work Requests Bid',
      type: 'Number',
      column: 'successful_work_requests_bid',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'totalWorkRequestsBid',
      name: 'Total Work Requests Bid',
      type: 'Number',
      column: 'total_work_requests_bid',
      maxLength: 255,
    },
  ],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
};
