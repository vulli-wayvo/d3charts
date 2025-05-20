/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { COPLocations } from '@/lib/common/ds/types/cop/COPLocations';

export const COPLocationsDS: DataSource<COPLocations> = {
  ...DefaultDataSource,
  id: 'COPLocations',
  tableName: 'cop_locations',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'addressLine1',
      name: 'Address Line 1',
      type: 'Text',
      column: 'address_line1',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'addressLine2',
      name: 'Address Line 2',
      type: 'Text',
      column: 'address_line2',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'alternateStateCode',
      name: 'Alternate State Code',
      type: 'Text',
      column: 'alternate_state_code',
      maxLength: 10,
    },
    {
      ...DefaultAttribute,
      code: 'city',
      name: 'City',
      type: 'Text',
      column: 'city',
      maxLength: 100,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'clientId',
      name: 'Client Id',
      type: 'Text',
      column: 'client_id',
      maxLength: 40,
      optional: true,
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
      code: 'isGeofenced',
      name: 'Is Geofenced',
      type: 'Boolean',
      column: 'is_geofenced',
      maxLength: 255,
      optional: false,
      defaultValue: 'false',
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
      code: 'locationId',
      name: 'Location Id',
      type: 'Text',
      column: 'location_id',
      maxLength: 40,
      primary: true,
      optional: false,
      defaultValue: 'ULID',
    },
    {
      ...DefaultAttribute,
      code: 'region',
      name: 'Region',
      type: 'Text',
      column: 'region',
      maxLength: 20,
      optional: false,
      defaultValue: 'All Regions',
    },
    {
      ...DefaultAttribute,
      code: 'stateProvince',
      name: 'State Province',
      type: 'Text',
      column: 'state_province',
      maxLength: 100,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'storeNumber',
      name: 'Store Number',
      type: 'Text',
      column: 'store_number',
      maxLength: 50,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'tracktikSiteId',
      name: 'Tracktik Site Id',
      type: 'Text',
      column: 'tracktik_site_id',
      maxLength: 50,
    },
    {
      ...DefaultAttribute,
      code: 'ukgSiteId',
      name: 'Ukg Site Id',
      type: 'Text',
      column: 'ukg_site_id',
      maxLength: 50,
    },
    {
      ...DefaultAttribute,
      code: 'zipPostalCode',
      name: 'Zip Postal Code',
      type: 'Text',
      column: 'zip_postal_code',
      maxLength: 20,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'locationStatus',
      name: 'Location Status',
      type: 'Text',
      column: 'location_status',
      maxLength: 20,
      optional: false,
      defaultValue: 'Draft',
    },
  ],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
  preQuery: async ({ query, session }) => {
    const { clientId } = session.user;
    if (!clientId) {
      throw new Error('Client ID is required');
    }
    query.data = {
      ...query.data,
      clientId,
    };
    return query;
  },
  beforeInsert: async ({ rows, session }) => {
    const { clientId } = session.user;
    if (!clientId) {
      throw new Error('Client ID is required');
    }
    for (const row of rows) {
      row.clientId = clientId;
    }
    return { rows };
  },
};
