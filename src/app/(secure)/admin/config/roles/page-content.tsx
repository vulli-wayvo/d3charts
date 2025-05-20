'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { useStore } from '@/lib/core/client/store';
import type { Roles } from '@/lib/common/ds/types/core/Roles';
import { ShoppingCart } from 'lucide-react';
import EditForm from './edit-form';
import useSmartSearchColumns from './useSmartSearchColumns';
import useTableColumns from './useTableColumns';

export default function PageContent() {
  const store = useStore<Roles>({
    datasourceId: 'Roles',
    page: 'roles-page',
    alias: 'roles-all',
    limit: 20,
    includeCount: true,
    autoQuery: true,
  });
  const smartSearchColumns = useSmartSearchColumns();
  const tableColumns = useTableColumns(store);

  return (
    <PageShell title="Roles" noPadding>
      <PageLayoutTemplate
        title="Roles"
        subTitle="Manage Roles"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="roles-page"
        itemId="roles"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Roles"
      />
    </PageShell>
  );
}
