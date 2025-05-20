'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import EditForm from './components/edit-form';
import useCOPWorkRequestsSmartSearchColumns from './hooks/smart-search-columns';
import useCOPWorkRequestsTableColumns from './hooks/table-columns';
import { useCOPWorkRequestsStore } from './hooks/use-store';

export default function COPWorkRequestsPageContent() {
  const store = useCOPWorkRequestsStore();
  const smartSearchColumns = useCOPWorkRequestsSmartSearchColumns();
  const tableColumns = useCOPWorkRequestsTableColumns(store);

  return (
    <PageShell title="Cop Work Requests" noPadding>
      <PageLayoutTemplate
        title="Cop Work Requests"
        subTitle="Manage Cop Work Requests"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-work-requests-page"
        itemId="cop-work-requests"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Work Requests"
      />
    </PageShell>
  );
}
