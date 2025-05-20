'use client';

import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const PerformanceOverviewPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function PerformanceOverviewPage() {
  return (
    <Suspense fallback={<Suspended name="PerformanceOverviewPage" />}>
      <PerformanceOverviewPageContent />
    </Suspense>
  );
}
