/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '../defaults';
import type { Roles } from '@/lib/common/ds/types/core/Roles';

export const RolesDataSource: DataSource<Roles> = {
  ...DefaultDataSource,
  id: 'Roles',
  tableName: 'wv_roles',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'createdAt',
      name: 'Created At',
      type: 'Date',
      column: 'created_at',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'createdBy',
      name: 'Created By',
      type: 'Text',
      column: 'created_by',
      maxLength: 128,
      optional: false,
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
      code: 'endDate',
      name: 'End Date',
      type: 'Date',
      column: 'end_date',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'roleCode',
      name: 'Role Code',
      type: 'Text',
      column: 'role_code',
      maxLength: 128,
      primary: true,

      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'roleName',
      name: 'Role Name',
      type: 'Text',
      column: 'role_name',
      maxLength: 128,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'startDate',
      name: 'Start Date',
      type: 'Date',
      column: 'start_date',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'updatedAt',
      name: 'Updated At',
      type: 'Date',
      column: 'updated_at',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'updatedBy',
      name: 'Updated By',
      type: 'Text',
      column: 'updated_by',
      maxLength: 128,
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
