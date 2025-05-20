/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface Audit {
  attributeCode: string;
  auditId: number;
  datasourceId: string;
  newClobValue?: string | null;
  newDatetimeValue?: ISODateString | null;
  newDoubleValue?: number | null;
  newStringValue?: string | null;
  oldClobValue?: string | null;
  oldDatetimeValue?: ISODateString | null;
  oldDoubleValue?: number | null;
  oldStringValue?: string | null;
  pkValue: string;
  updatedAt: ISODateString;
  updatedBy: string;
  valueType: string;
}
