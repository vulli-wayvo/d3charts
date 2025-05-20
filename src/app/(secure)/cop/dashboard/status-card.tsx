'use client';

import { Card, CardContent } from '@/components/ui/card';
import { FileText, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { WORK_REQUEST_STATUS_OPTIONS, type COPWorkRequests } from '@/lib/common/ds/types/cop/COPWorkRequests';
import { useCOPWorkRequestsListStore } from '../work-requests/list/hooks/use-store';
import type { DBRow } from '@/lib/core/common/ds/types/filter';
import { useState } from 'react';

export function StatusCard({ row }: { row: DBRow<COPWorkRequests> }) {
  const listStore = useCOPWorkRequestsListStore();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  return (
    <Card
      className="cursor-pointer p-0"
      key={row.status}
      onClick={async () => {
        setIsLoading(true);
        try {
          listStore.setSmartSearchFilters([
            {
              status: { is: row.status },
            },
          ]);
          await listStore.executeQuery();
          router.push('/cop/work-requests/list');
        } finally {
          setIsLoading(false);
        }
      }}
    >
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div
            className="rounded-lg p-2"
            style={{
              color: WORK_REQUEST_STATUS_OPTIONS[row.status]?.color,
            }}
          >
            {isLoading ? <Loader2 className="h-6 w-6 animate-spin" /> : <FileText className="h-6 w-6" />}
          </div>
          <div>
            <p className="text-neutral-500 text-sm">
              {WORK_REQUEST_STATUS_OPTIONS[row.status]?.label ?? `${row.status} (unknown status)`} Requests
            </p>
            <h3 className="font-bold text-2xl">{row.workRequestId}</h3>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
