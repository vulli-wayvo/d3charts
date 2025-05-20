'use client';
import type { COPWorkRequests, WorkRequestStatus } from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { UserRole } from '../../client/status';
import { DemoUserContextProvider } from './demo-context';
import { WorkRequestDetailContent } from './page-content';

export default function WorkRequestDetailPage({
  workRequest,
}: {
  workRequest: DBRow<COPWorkRequests>;
}) {
  const _router = useRouter();

  // Demo state
  const [demoRole, _setDemoRole] = useState<UserRole>('CLIENT');

  const handleStatusChange = (_newStatus: WorkRequestStatus) => {};

  return (
    <DemoUserContextProvider role={demoRole}>
      <WorkRequestDetailContent workRequest={workRequest} onStatusChange={handleStatusChange} />
    </DemoUserContextProvider>
  );
}
