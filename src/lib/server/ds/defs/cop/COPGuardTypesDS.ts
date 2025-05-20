/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { COPGuardTypes } from '@/lib/common/ds/types/cop/COPGuardTypes';

export const COPGuardTypesDS: DataSource<COPGuardTypes> = {
  ...DefaultDataSource,
  id: 'COPGuardTypes',
  tableName: 'cop_guard_types',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'baseHourlyRate',
      name: 'Base Hourly Rate',
      type: 'Number',
      column: 'base_hourly_rate',
      maxLength: 255,
      optional: false,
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
      code: 'description',
      name: 'Description',
      type: 'Text',
      column: 'description',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'guardTypeId',
      name: 'Guard Type Id',
      type: 'Text',
      column: 'guard_type_id',
      maxLength: 40,
      primary: true,

      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'holidayRateMultiplier',
      name: 'Holiday Rate Multiplier',
      type: 'Number',
      column: 'holiday_rate_multiplier',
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
      code: 'name',
      name: 'Name',
      type: 'Text',
      column: 'name',
      maxLength: 100,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'overtimeMultiplier',
      name: 'Overtime Multiplier',
      type: 'Number',
      column: 'overtime_multiplier',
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
