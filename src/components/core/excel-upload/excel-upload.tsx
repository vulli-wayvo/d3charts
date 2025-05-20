/* Copyright (c) 2024-present WAYVO Corp. */
'use client';

import React, { memo, Suspense } from 'react';
import type { ExcelUploadProps } from './types';
import ExcelUploadLazy from './excel-upload-lazy';

function ExcelUpload<T extends object>(props: ExcelUploadProps<T>) {
  return (
    <Suspense fallback={<div>Loading ClientSideExcelUploadLazy...</div>}>
      <ExcelUploadLazy {...props} />
    </Suspense>
  );
}

export default memo(ExcelUpload) as <T extends object>(props: ExcelUploadProps<T>) => React.ReactNode;
