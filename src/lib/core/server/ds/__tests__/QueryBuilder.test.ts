/* Copyright (c) 2023-present Wayvo Corp. */

import { beforeEach, describe, expect, it as test } from 'vitest';
import { QueryBuilder } from '../QueryBuilder';
import { BASE_QUERY, TestDS, type TestDataSourceType } from './sample-ds';

describe('QueryBuilder', () => {
  let queryBuilder: QueryBuilder<TestDataSourceType>;

  beforeEach(() => {
    queryBuilder = new QueryBuilder(TestDS);
  });

  test('should be a function', () => {
    expect(QueryBuilder).toBeInstanceOf(Function);
  });

  test('should be able to build a query', () => {
    expect(queryBuilder).toBeInstanceOf(QueryBuilder);
  });

  test('should be able to build a query with a empty query', () => {
    queryBuilder.applyQuery({});
    expect(queryBuilder.getQuery()).toBe(`${BASE_QUERY} LIMIT $1 OFFSET $2`);
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with a sort', () => {
    queryBuilder.applyQuery({
      sort: { roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(`${BASE_QUERY} ORDER BY x."role_code" ASC LIMIT $1 OFFSET $2`);
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with a descending sort', () => {
    queryBuilder.applyQuery({
      sort: { roleCode: -1 },
    });
    expect(queryBuilder.getQuery()).toBe(`${BASE_QUERY} ORDER BY x."role_code" DESC LIMIT $1 OFFSET $2`);
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with a multiple sort', () => {
    queryBuilder.applyQuery({
      sort: { roleName: -1, roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} ORDER BY x."role_name" DESC, x."role_code" ASC LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with a multiple sort with correct order', () => {
    queryBuilder.applyQuery({
      sort: { roleName: -2, roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} ORDER BY x."role_code" ASC, x."role_name" DESC LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with a filter and a limit', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      limit: 10,
    });
    expect(queryBuilder.getQuery()).toBe(`${BASE_QUERY} WHERE (x."role_code" = $1) LIMIT $2 OFFSET $3`);
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 10, 0]);
  });

  test('should be able to build a query with a filter and a limit and an offset', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      limit: 10,
      offset: 10,
    });
    expect(queryBuilder.getQuery()).toBe(`${BASE_QUERY} WHERE (x."role_code" = $1) LIMIT $2 OFFSET $3`);
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 10, 10]);
  });

  test('should be able to build a query with a filter and a limit and an offset and a sort', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      limit: 10,
      offset: 10,
      sort: { roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} WHERE (x."role_code" = $1) ORDER BY x."role_code" ASC LIMIT $2 OFFSET $3`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 10, 10]);
  });

  test('should be able to build a query with a filter and a limit and an offset and a sort and a select', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      select: ['roleCode', 'roleName'],
      limit: 10,
      offset: 10,
      sort: { roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_code" "roleCode", x."role_name" "roleName" FROM "test_data_source_table" AS x WHERE (x."role_code" = $1) ORDER BY x."role_code" ASC LIMIT $2 OFFSET $3`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 10, 10]);
  });

  test('should be able to build a query with a select with a calculated field', () => {
    queryBuilder.applyQuery({
      select: ['calcField'],
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x.seq_no * 2 "calcField" FROM "test_data_source_table" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should throw an error if both groupBy and select are specified', () => {
    expect(() => {
      queryBuilder.applyQuery({
        filter: [{ roleCode: { is: 'ADMIN' } }],
        select: ['roleCode', 'roleName'],
        groupBy: ['roleCode'],
        limit: 10,
        offset: 10,
        sort: { roleCode: 1 },
      });
    }).toThrow('Cannot specify both groupBy and select');
  });

  test('should be able to build a query with a groupBy', () => {
    queryBuilder.applyQuery({
      groupBy: ['roleCode'],
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_code" "roleCode" FROM "test_data_source_table" AS x GROUP BY x."role_code" LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with a filter and a limit and an offset and a sort and a groupBy', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      groupBy: ['roleCode'],
      limit: 10,
      offset: 10,
      sort: { roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_code" "roleCode" FROM "test_data_source_table" AS x WHERE (x."role_code" = $1) GROUP BY x."role_code" ORDER BY x."role_code" ASC LIMIT $2 OFFSET $3`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 10, 10]);
  });

  test('should be able to build a query with groupBy and aggregate function', () => {
    queryBuilder.applyQuery({
      groupBy: ['roleName'],
      aggregate: [{ code: 'roleCode', func: 'Count', intoCode: 'roleCode' }],
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_name" "roleName", COUNT(x."role_code") "roleCode" FROM "test_data_source_table" AS x GROUP BY x."role_name" LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with groupBy and multiple aggregate functions', () => {
    queryBuilder.applyQuery({
      groupBy: ['roleName'],
      aggregate: [
        { code: 'roleCode', func: 'Count', intoCode: 'roleCode' },
        { code: 'seqNo', func: 'Sum', intoCode: 'seqNo' },
      ],
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_name" "roleName", COUNT(x."role_code") "roleCode", SUM(x."seq_no") "seqNo" FROM "test_data_source_table" AS x GROUP BY x."role_name" LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should be able to build a query with groupBy and aggregate function and filter', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      groupBy: ['roleName'],
      aggregate: [{ code: 'roleCode', func: 'Count', intoCode: 'roleCode' }],
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_name" "roleName", COUNT(x."role_code") "roleCode" FROM "test_data_source_table" AS x WHERE (x."role_code" = $1) GROUP BY x."role_name" LIMIT $2 OFFSET $3`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 20, 0]);
  });

  test('should be able to build a query with groupBy and aggregate function and filter and sort', () => {
    queryBuilder.applyQuery({
      filter: [{ roleCode: { is: 'ADMIN' } }],
      groupBy: ['roleName'],
      aggregate: [{ code: 'roleCode', func: 'Count', intoCode: 'roleCode' }],
      sort: { roleName: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_name" "roleName", COUNT(x."role_code") "roleCode" FROM "test_data_source_table" AS x WHERE (x."role_code" = $1) GROUP BY x."role_name" ORDER BY x."role_name" ASC LIMIT $2 OFFSET $3`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 20, 0]);
  });

  test('should be able to build a query with a data', () => {
    const date = new Date();
    queryBuilder.applyQuery({
      data: { roleCode: 'ADMIN', seqNo: 10, startDate: date.toISOString(), ynFlag: 'Y', tfFlag: 'T', isActive: true },
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} WHERE x."role_code" = $1 AND x."seq_no" = $2 AND x."start_date" = $3 AND x."yn_flag" = $4 AND x."tf_flag" = $5 AND x."is_active" = $6 LIMIT $7 OFFSET $8`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 10, date, 'Y', 'T', true, 20, 0]);
  });

  // fullSQL
  test('should be able to build a query with a fullSQL', () => {
    const fullSQL = 'SELECT * FROM "test_data_source_table" AS x WHERE x."role_code" = $1';
    queryBuilder.applyQuery({
      fullSQL,
      whereClauseParamList: ['ADMIN'],
    });
    expect(queryBuilder.getQuery()).toBe(fullSQL);
    expect(queryBuilder.getParams()).toEqual(['ADMIN']);
  });

  // with projection
  test('should be able to build a query with a projection', () => {
    queryBuilder.applyQuery({
      projection: { roleCode: 1 },
    });
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."role_code" "roleCode" FROM "test_data_source_table" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });

  test('should throw an error if projection is used along with select', () => {
    expect(() => {
      queryBuilder.applyQuery({
        projection: { roleCode: 1 },
        select: ['roleCode', 'roleName'],
      });
    }).toThrow('Cannot specify both projection and select');
  });

  test('should be able to build a query with a anyof', () => {
    queryBuilder.applyQuery({
      filter: [{ anyof: [{ roleCode: { is: 'ADMIN' } }, { roleCode: { is: 'USER' } }] }],
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} WHERE ((x."role_code" = $1 OR x."role_code" = $2)) LIMIT $3 OFFSET $4`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN', 'USER', 20, 0]);
  });

  test('should be able to build a query with a allof', () => {
    queryBuilder.applyQuery({
      filter: [{ allof: [{ roleCode: { sw: 'ADMIN' } }, { roleCode: { ew: 'USER' } }] }],
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} WHERE ((x."role_code" LIKE $1 AND x."role_code" LIKE $2)) LIMIT $3 OFFSET $4`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN%', '%USER', 20, 0]);
  });

  test('should be able to build a query with a noneof', () => {
    queryBuilder.applyQuery({
      filter: [{ noneof: [{ roleCode: { sw: 'ADMIN' } }, { roleCode: { ew: 'USER' } }] }],
    });
    expect(queryBuilder.getQuery()).toBe(
      `${BASE_QUERY} WHERE (NOT (x."role_code" LIKE $1 OR x."role_code" LIKE $2)) LIMIT $3 OFFSET $4`,
    );
    expect(queryBuilder.getParams()).toEqual(['ADMIN%', '%USER', 20, 0]);
  });
});
