// src/app/work-requests/create/page.tsx
'use client';

import PageShell from '@/components/core/page/page-shell';
import { CreateWorkRequestContent } from './page-content';
import { useEffect } from 'react';
import { useAddCOPWorkRequestsStore, useCOPWorkRequestShiftsStore } from '../../hooks/use-store';
import { useCurrentRow, useIsStoreLoading } from '@/components/core/hooks/useStoreHooks';
import { Loader2 } from 'lucide-react';

export default function CreateWorkRequestPage({ id }: { id: string }) {
  const store = useAddCOPWorkRequestsStore();
  const shiftStore = useCOPWorkRequestShiftsStore();

  useEffect(() => {
    async function load() {
      shiftStore.clearSync();
      store.clearSync();
      if (id === 'new') {
        await store.createNew({
          partialRecord: {},
        });
        store.setIsLoading(false);
      } else {
        const p1 = store.executeQuery({
          query: {
            data: {
              workRequestId: id,
            },
          },
        });
        const p2 = await shiftStore.executeQuery({
          query: {
            data: {
              workRequestId: id,
            },
          },
        });
        await Promise.all([p1, p2]);
      }
    }
    load();
  }, [id, store, shiftStore]);
  const isLoading = useIsStoreLoading(store);
  const isLoadingShift = useIsStoreLoading(shiftStore);
  const row = useCurrentRow(store);

  return (
    <PageShell title="Create New Work Request">
      {isLoading || isLoadingShift ? (
        <div className="flex h-full items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin" />
        </div>
      ) : !row ? (
        <div className="flex h-full items-center justify-center">
          <p>Work Request not found</p>
        </div>
      ) : (
        <CreateWorkRequestContent />
      )}
    </PageShell>
  );
}
