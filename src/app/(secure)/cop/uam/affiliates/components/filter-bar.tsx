'use client';

import Suspended from '@/components/core/common/Suspended';
import Filters from '@/components/core/page/filters';
import { Button } from '@/components/ui/button';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { PlusIcon } from 'lucide-react';
import { Suspense } from 'react';
import useCOPAffiliatesSmartSearchColumns from '../hooks/smart-search-columns';

export function COPAffiliatesFilterBar({
  store,
  table,
  pageId,
  itemId,
  addNewClick,
}: {
  store: Store<COPAffiliateDetailsV>;
  table: Table<COPAffiliateDetailsV>;
  pageId: string;
  itemId: string;
  addNewClick: () => void;
}) {
  const smartSearchColumns = useCOPAffiliatesSmartSearchColumns();

  return (
    <Suspense fallback={<Suspended name="Filters" />}>
      <div className="flex shrink-0 items-center gap-2">
        <Filters
          border="full"
          columns={smartSearchColumns}
          itemId={itemId}
          pageId={pageId}
          roundedCorners
          store={store}
          table={table}
        />
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="default" onClick={addNewClick}>
            <PlusIcon className="h-4 w-4" />
            Add New Cop Affiliates
          </Button>
        </div>
      </div>
    </Suspense>
  );
}
