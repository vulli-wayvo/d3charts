/* Copyright (c) 2023-present Wayvo Corp. */

import type { Audit } from '@/lib/common/ds/types/core/Audit';
import { QueryBuilder } from '@/lib/core/server/ds/QueryBuilder';
import { beforeEach, describe, expect, it as test } from 'vitest';
import { AuditDataSource } from '../AuditDataSource';

describe('AuditDataSource', () => {
  let queryBuilder: QueryBuilder<Audit>;

  beforeEach(() => {
    queryBuilder = new QueryBuilder(AuditDataSource);
  });

  test('should be able to build a query', () => {
    queryBuilder.applyQuery({});
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."attribute_code" "attributeCode", x."audit_id" "auditId", x."datasource_id" "datasourceId", x."new_clob_value" "newClobValue", x."new_datetime_value" "newDatetimeValue", x."new_double_value" "newDoubleValue", x."new_string_value" "newStringValue", x."old_clob_value" "oldClobValue", x."old_datetime_value" "oldDatetimeValue", x."old_double_value" "oldDoubleValue", x."old_string_value" "oldStringValue", x."pk_value" "pkValue", x."updated_at" "updatedAt", x."updated_by" "updatedBy", x."value_type" "valueType" FROM "wv_audit" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });
});
