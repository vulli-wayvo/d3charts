/* Copyright (c) 2023-present Wayvo Corp. */

import type { SavedSearch } from '@/lib/common/ds/types/core/SavedSearch';
import { QueryBuilder } from '@/lib/core/server/ds/QueryBuilder';
import { beforeEach, describe, expect, it as test } from 'vitest';
import { SavedSearchDataSource } from '../SavedSearchDataSource';

describe('SavedSearchDataSource', () => {
  let queryBuilder: QueryBuilder<SavedSearch<unknown>>;

  beforeEach(() => {
    queryBuilder = new QueryBuilder(SavedSearchDataSource);
  });

  test('should be able to build a query', () => {
    queryBuilder.applyQuery({});
    expect(queryBuilder.getQuery()).toBe(
      `SELECT x."created_at" "createdAt", x."created_by" "createdBy", x."description" "description", x."id" "id", x."is_default" "isDefault", x."is_public" "isPublic", x."item_id" "itemId", x."name" "name", x."owner" "owner", x."page_id" "pageId", x."payload" "payload", x."updated_at" "updatedAt", x."updated_by" "updatedBy" FROM "wv_saved_search" AS x LIMIT $1 OFFSET $2`,
    );
    expect(queryBuilder.getParams()).toEqual([20, 0]);
  });
});
