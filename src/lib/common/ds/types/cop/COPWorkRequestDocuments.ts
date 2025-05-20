/* Copyright (c) 2024-present Wayvo Corp. */

import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

export interface COPWorkRequestDocuments {
  createdBy?: number | null;
  creationDate?: ISODateString | null;
  documentId: string;
  documentType: string;
  fileName: string;
  filePath: string;
  fileSize?: number | null;
  fileType?: string | null;
  lastUpdateDate?: ISODateString | null;
  lastUpdatedBy?: number | null;
  workRequestId: string;
}
