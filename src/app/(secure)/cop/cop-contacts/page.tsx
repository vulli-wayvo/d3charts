'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const COPContactsPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function COPContactsPage() {
  return (
    <Suspense fallback={<Suspended name="COPContactsPage" />}>
      <COPContactsPageContent />
    </Suspense>
  );
}
