'use client';

import { useCurrentRow, useIsStoreLoading } from '@/components/core/hooks/useStoreHooks';
import PageShell from '@/components/core/page/page-shell';
import { use, useEffect } from 'react';
import { useAddCOPWorkRequestsStore, useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import WorkRequestDetailPage from './page-inner';
import { Skeleton } from '@/components/ui/skeleton';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import type { COPWorkRequests } from '@/lib/common/ds/types/cop/COPWorkRequests';

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  const store = useAddCOPWorkRequestsStore();
  const shiftStore = useCOPWorkRequestShiftsStore();
  const { id } = use(params);

  useEffect(() => {
    store.executeQuery({
      query: {
        data: {
          workRequestId: id,
        },
      },
    });
    shiftStore.executeQuery({
      query: {
        data: {
          workRequestId: id,
        },
      },
    });
  }, [id, store, shiftStore]);
  const isLoading = useIsStoreLoading(store);
  const isLoadingShift = useIsStoreLoading(shiftStore);
  const row = useCurrentRow(store) as DBRow<COPWorkRequests>;

  return (
    <PageShell title={`Work Request: ${id}`}>
      {isLoading || isLoadingShift ? (
        <div className="flex h-full items-center justify-center">
          <div className="p-6">
            <Skeleton className="mb-6 h-12 w-1/3" />
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
              <Skeleton className="h-64" />
            </div>
          </div>
        </div>
      ) : !row ? (
        <div className="flex h-full items-center justify-center">
          <p>Work Request not found</p>
        </div>
      ) : (
        <WorkRequestDetailPage workRequest={row} />
      )}
    </PageShell>
  );
}
