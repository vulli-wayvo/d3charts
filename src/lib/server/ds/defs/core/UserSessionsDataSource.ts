/* Copyright (c) 2024-present Wayvo Corp. */

import type { UserSessions } from '@/lib/common/ds/types/core/UserSessions';
import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess, DefaultReadOnlyAccess } from '../defaults';

export const UserSessionsDataSource: DataSource<UserSessions> = {
  ...DefaultDataSource,
  id: 'UserSessions',
  tableName: 'wv_user_sessions',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'csrfToken',
      name: 'Csrf Token',
      type: 'Text',
      column: 'csrf_token',
      maxLength: 128,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'expiresAt',
      name: 'Expires At',
      type: 'Date',
      column: 'expires_at',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'ipAddress',
      name: 'Ip Address',
      type: 'Text',
      column: 'ip_address',
      maxLength: 128,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'lastAccessedAt',
      name: 'Last Accessed At',
      type: 'Date',
      column: 'last_accessed_at',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'sessionId',
      name: 'Session Id',
      type: 'Text',
      column: 'session_id',
      maxLength: 40,
      primary: true,

      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'signedInAt',
      name: 'Signed In At',
      type: 'Date',
      column: 'signed_in_at',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'signedOutAt',
      name: 'Signed Out At',
      type: 'Date',
      column: 'signed_out_at',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'userAgent',
      name: 'User Agent',
      type: 'Text',
      column: 'user_agent',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'userId',
      name: 'User Id',
      type: 'Number',
      column: 'user_id',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'userName',
      name: 'User Name',
      type: 'Text',
      column: 'user_name',
      maxLength: 128,
      optional: false,
    },
  ],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
    {
      ...DefaultReadOnlyAccess,
      roleCode: 'guest',
    },
  ],
};
