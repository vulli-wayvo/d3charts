'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const COPLocationsPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function COPLocationsPage() {
  return (
    <Suspense fallback={<Suspended name="COPLocationsPage" />}>
      <COPLocationsPageContent />
    </Suspense>
  );
}
