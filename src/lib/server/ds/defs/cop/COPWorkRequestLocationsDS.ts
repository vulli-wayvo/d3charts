/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { COPWorkRequestLocations } from '@/lib/common/ds/types/cop/COPWorkRequestLocations';

export const COPWorkRequestLocationsDS: DataSource<COPWorkRequestLocations> = {
  ...DefaultDataSource,
  id: 'COPWorkRequestLocations',
  tableName: 'cop_work_request_locations',
  attributes: [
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
    },
    {
      ...DefaultAttribute,
      code: 'workRequestId',
      name: 'Work Request Id',
      type: 'Text',
      column: 'work_request_id',
      maxLength: 40,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'workRequestLocationId',
      name: 'Work Request Location Id',
      type: 'Text',
      column: 'work_request_location_id',
      maxLength: 40,
      optional: false,
    },
  ],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
};
