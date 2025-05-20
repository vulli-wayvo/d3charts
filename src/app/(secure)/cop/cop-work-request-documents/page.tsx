'use client';

import { Suspense } from 'react';
import Suspended from '@/components/core/common/Suspended';
import dynamic from 'next/dynamic';

const COPWorkRequestDocumentsPageContent = dynamic(() => import('./page-content'), {
  ssr: false,
});

export default function COPWorkRequestDocumentsPage() {
  return (
    <Suspense fallback={<Suspended name="COPWorkRequestDocumentsPage" />}>
      <COPWorkRequestDocumentsPageContent />
    </Suspense>
  );
}
