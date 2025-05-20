/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { COPUsers } from '@/lib/common/ds/types/cop/COPUsers';

export const COPUsersDS: DataSource<COPUsers> = {
  ...DefaultDataSource,
  id: 'COPUsers',
  tableName: 'cop_users',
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
      code: 'email',
      name: 'Email',
      type: 'Text',
      column: 'email',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'firstName',
      name: 'First Name',
      type: 'Text',
      column: 'first_name',
      maxLength: 100,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'lastName',
      name: 'Last Name',
      type: 'Text',
      column: 'last_name',
      maxLength: 100,
      optional: false,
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
      code: 'phoneNumber',
      name: 'Phone Number',
      type: 'Text',
      column: 'phone_number',
      maxLength: 20,
    },
    {
      ...DefaultAttribute,
      code: 'region',
      name: 'Region',
      type: 'Text',
      column: 'region',
      maxLength: 50,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'roles',
      name: 'Roles',
      type: 'JSON',
      column: 'roles',
      maxLength: 255,
      optional: true,
    },
    {
      ...DefaultAttribute,
      code: 'userId',
      name: 'User Id',
      type: 'Number',
      column: 'user_id',
      maxLength: 255,
      primary: true,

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
