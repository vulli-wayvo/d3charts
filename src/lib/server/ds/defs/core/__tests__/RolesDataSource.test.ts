/* Copyright (c) 2023-present Wayvo Corp. */

import type { Roles } from '@/lib/common/ds/types/core/Roles';
import { QueryBuilder } from '@/lib/core/server/ds/QueryBuilder';
import { beforeEach, describe, expect, it as test } from 'vitest';
import { RolesDataSource } from '../RolesDataSource';

describe('RolesDataSource', () => {
  let queryBuilder: QueryBuilder<Roles>;

  beforeEach(() => {
    queryBuilder = new QueryBuilder(RolesDataSource);
  });

  test('should be able to build a query', () => {
    queryBuilder.applyQuery({});
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."created_at" "createdAt", x."created_by" "createdBy", x."description" "description", x."end_date" "endDate", x."role_code" "roleCode", x."role_name" "roleName", x."start_date" "startDate", x."updated_at" "updatedAt", x."updated_by" "updatedBy" FROM "wv_roles" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });
});
