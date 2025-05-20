// src/app/work-requests/create/page.tsx
'use client';

import dynamic from 'next/dynamic';
import { use } from 'react';

const PageDynamic = dynamic(() => import('./page-dynamic'), {
  ssr: false,
});

export default function PageIndex({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);

  return <PageDynamic id={id} />;
}
