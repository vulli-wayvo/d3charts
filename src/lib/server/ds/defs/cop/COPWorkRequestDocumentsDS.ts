/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { COPWorkRequestDocuments } from '@/lib/common/ds/types/cop/COPWorkRequestDocuments';

export const COPWorkRequestDocumentsDS: DataSource<COPWorkRequestDocuments> = {
  ...DefaultDataSource,
  id: 'COPWorkRequestDocuments',
  tableName: 'cop_work_request_documents',
  attributes: [
    {
      ...DefaultAttribute,
      code: 'createdBy',
      name: 'Created By',
      type: 'Number',
      column: 'created_by',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'creationDate',
      name: 'Creation Date',
      type: 'Date',
      column: 'creation_date',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'documentId',
      name: 'Document Id',
      type: 'Text',
      column: 'document_id',
      maxLength: 40,
      primary: true,

      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'documentType',
      name: 'Document Type',
      type: 'Text',
      column: 'document_type',
      maxLength: 50,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'fileName',
      name: 'File Name',
      type: 'Text',
      column: 'file_name',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'filePath',
      name: 'File Path',
      type: 'Text',
      column: 'file_path',
      maxLength: 255,
      optional: false,
    },
    {
      ...DefaultAttribute,
      code: 'fileSize',
      name: 'File Size',
      type: 'Number',
      column: 'file_size',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'fileType',
      name: 'File Type',
      type: 'Text',
      column: 'file_type',
      maxLength: 124,
    },
    {
      ...DefaultAttribute,
      code: 'lastUpdateDate',
      name: 'Last Update Date',
      type: 'Date',
      column: 'last_update_date',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'lastUpdatedBy',
      name: 'Last Updated By',
      type: 'Number',
      column: 'last_updated_by',
      maxLength: 255,
    },
    {
      ...DefaultAttribute,
      code: 'workRequestId',
      name: 'Work Request Id',
      type: 'Text',
      column: 'work_request_id',
      maxLength: 40,
      optional: false,
    },
  ],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
};
