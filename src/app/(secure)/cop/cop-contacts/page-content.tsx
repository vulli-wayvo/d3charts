'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import EditForm from './components/edit-form';
import useCOPContactsSmartSearchColumns from './hooks/smart-search-columns';
import useCOPContactsTableColumns from './hooks/table-columns';
import { useCOPContactsStore } from './hooks/use-store';

export default function COPContactsPageContent() {
  const store = useCOPContactsStore();
  const smartSearchColumns = useCOPContactsSmartSearchColumns();
  const tableColumns = useCOPContactsTableColumns(store);

  return (
    <PageShell title="Cop Contacts" noPadding>
      <PageLayoutTemplate
        title="Cop Contacts"
        subTitle="Manage Cop Contacts"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-contacts-page"
        itemId="cop-contacts"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Contacts"
      />
    </PageShell>
  );
}
