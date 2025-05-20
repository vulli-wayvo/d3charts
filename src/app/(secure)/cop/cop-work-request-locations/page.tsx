'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const COPWorkRequestLocationsPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function COPWorkRequestLocationsPage() {
  return (
    <Suspense fallback={<Suspended name="COPWorkRequestLocationsPage" />}>
      <COPWorkRequestLocationsPageContent />
    </Suspense>
  );
}
