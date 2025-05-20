/* Copyright (c) 2023-present Wayvo Corp. */

import type { UserSessions } from '@/lib/common/ds/types/core/UserSessions';
import { QueryBuilder } from '@/lib/core/server/ds/QueryBuilder';
import { beforeEach, describe, expect, it as test } from 'vitest';
import { UserSessionsDataSource } from '../UserSessionsDataSource';

describe('UserSessionsDataSource', () => {
  let queryBuilder: QueryBuilder<UserSessions>;

  beforeEach(() => {
    queryBuilder = new QueryBuilder(UserSessionsDataSource);
  });

  test('should be able to build a query', () => {
    queryBuilder.applyQuery({});
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."csrf_token" "csrfToken", x."expires_at" "expiresAt", x."ip_address" "ipAddress", x."last_accessed_at" "lastAccessedAt", x."session_id" "sessionId", x."signed_in_at" "signedInAt", x."signed_out_at" "signedOutAt", x."user_agent" "userAgent", x."user_id" "userId", x."user_name" "userName" FROM "wv_user_sessions" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });
});
