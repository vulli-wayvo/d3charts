'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { useStore } from '@/lib/core/client/store';
import type { Users } from '@/lib/common/ds/types/core/Users';
import { ShoppingCart } from 'lucide-react';
import EditForm from './edit-form';
import useSmartSearchColumns from './useSmartSearchColumns';
import useTableColumns from './useTableColumns';

export default function PageContent() {
  const store = useStore<Users>({
    datasourceId: 'Users',
    page: 'users-page',
    alias: 'users-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
  const smartSearchColumns = useSmartSearchColumns();
  const tableColumns = useTableColumns(store);

  return (
    <PageShell title="Users" noPadding>
      <PageLayoutTemplate
        title="Users"
        subTitle="Manage Users"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="users-page"
        itemId="users"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Users"
      />
    </PageShell>
  );
}
