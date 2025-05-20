'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const COPWorkRequestsPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function COPWorkRequestsPage() {
  return (
    <Suspense fallback={<Suspended name="COPWorkRequestsPage" />}>
      <COPWorkRequestsPageContent />
    </Suspense>
  );
}
