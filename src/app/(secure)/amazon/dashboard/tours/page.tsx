'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const PageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function ToursPage() {
  return (
    <Suspense fallback={<Suspended name="ToursPage" />}>
      <PageContent />
    </Suspense>
  );
}
