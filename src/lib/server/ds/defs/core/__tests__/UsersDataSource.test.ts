/* Copyright (c) 2023-present Wayvo Corp. */

import type { Users } from '@/lib/common/ds/types/core/Users';
import { QueryBuilder } from '@/lib/core/server/ds/QueryBuilder';
import { beforeEach, describe, expect, it as test } from 'vitest';
import { UsersDataSource } from '../UsersDataSource';

describe('UsersDataSource', () => {
  let queryBuilder: QueryBuilder<Users>;

  beforeEach(() => {
    queryBuilder = new QueryBuilder(UsersDataSource);
  });

  test('should be able to build a query', () => {
    queryBuilder.applyQuery({});
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."api_key" "apiKey", x."api_secret" "apiSecret", x."created_at" "createdAt", x."created_by" "createdBy", x."display_name" "displayName", x."email" "email", x."end_date" "endDate", x."failed_login_attempts" "failedLoginAttempts", x."ip_address" "ipAddress", x."last_failed_login" "lastFailedLogin", x."last_failed_login_ip_address" "lastFailedLoginIpAddress", x."last_login" "lastLogin", x."last_password_reset" "lastPasswordReset", x."last_password_reset_by" "lastPasswordResetBy", x."last_password_reset_ip_address" "lastPasswordResetIpAddress", x."location_name" "locationName", x."locked" "locked", x."password_hash" "passwordHash", x."picture" "picture", x."previous_password_hashes" "previousPasswordHashes", x."settings" "settings", x."start_date" "startDate", x."updated_at" "updatedAt", x."updated_by" "updatedBy", x."user_id" "userId", x."user_name" "userName" FROM "wv_users" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });
});
