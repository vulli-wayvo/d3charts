'use client';

import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';

const SpendDetailsPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function SpendDetailsPage() {
  return (
    <Suspense fallback={<Suspended name="SpendDetailsPage" />}>
      <SpendDetailsPageContent />
    </Suspense>
  );
}
