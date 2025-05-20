'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import useCOPWorkRequestsSmartSearchColumns from './hooks/smart-search-columns';
import useCOPWorkRequestsTableColumns from './hooks/table-columns';
import { useCOPWorkRequestsListStore } from './hooks/use-store';

export default function COPWorkRequestsPageContent() {
  const store = useCOPWorkRequestsListStore();
  const smartSearchColumns = useCOPWorkRequestsSmartSearchColumns();
  const tableColumns = useCOPWorkRequestsTableColumns(store);

  return (
    <PageShell title="Cop Work Requests" noPadding>
      <PageLayoutTemplate
        title="Work Requests"
        subTitle="View and manage your work requests"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-work-requests-page"
        itemId="cop-work-requests"
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Work Requests"
      />
    </PageShell>
  );
}
