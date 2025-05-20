'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import EditForm from './components/edit-form';
import useCOPGuardTypesSmartSearchColumns from './hooks/smart-search-columns';
import useCOPGuardTypesTableColumns from './hooks/table-columns';
import { useCOPGuardTypesStore } from './hooks/use-store';

export default function COPGuardTypesPageContent() {
  const store = useCOPGuardTypesStore();
  const smartSearchColumns = useCOPGuardTypesSmartSearchColumns();
  const tableColumns = useCOPGuardTypesTableColumns(store);

  return (
    <PageShell title="Cop Guard Types" noPadding>
      <PageLayoutTemplate
        title="Cop Guard Types"
        subTitle="Manage Cop Guard Types"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-guard-types-page"
        itemId="cop-guard-types"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Guard Types"
      />
    </PageShell>
  );
}
