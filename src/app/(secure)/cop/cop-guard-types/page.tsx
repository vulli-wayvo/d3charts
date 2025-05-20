'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const COPGuardTypesPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function COPGuardTypesPage() {
  return (
    <Suspense fallback={<Suspended name="COPGuardTypesPage" />}>
      <COPGuardTypesPageContent />
    </Suspense>
  );
}
