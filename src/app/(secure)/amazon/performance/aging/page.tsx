/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const PageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function Page() {
  return (
    <Suspense fallback={<Suspended name="ARAging Page" />}>
      <PageContent />
    </Suspense>
  );
}
