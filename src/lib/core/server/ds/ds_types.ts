/* Copyright (c) 2024-present Wayvo Corp. */

import type { DBRow } from '@/lib/core/common/ds/types/filter';
import type { FieldDef } from 'pg';

export type QueryResult<T extends object> = {
  rows: DBRow<T>[];
  elapsed?: number;
  fields?: FieldDef[];
  sql?: string;
  params?: unknown[];
  count?: number;
};
