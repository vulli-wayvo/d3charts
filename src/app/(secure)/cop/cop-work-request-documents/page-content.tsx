'use client';

import PageShell from '@/components/core/page/page-shell';
import PageLayoutTemplate from '@/components/core/page/page-layout-template';
import { ShoppingCart } from 'lucide-react';
import EditForm from './components/edit-form';
import useCOPWorkRequestDocumentsSmartSearchColumns from './hooks/smart-search-columns';
import useCOPWorkRequestDocumentsTableColumns from './hooks/table-columns';
import { useCOPWorkRequestDocumentsStore } from './hooks/use-store';

export default function COPWorkRequestDocumentsPageContent() {
  const store = useCOPWorkRequestDocumentsStore();
  const smartSearchColumns = useCOPWorkRequestDocumentsSmartSearchColumns();
  const tableColumns = useCOPWorkRequestDocumentsTableColumns(store);

  return (
    <PageShell title="Cop Work Request Documents" noPadding>
      <PageLayoutTemplate
        title="Cop Work Request Documents"
        subTitle="Manage Cop Work Request Documents"
        icon={<ShoppingCart className="h-12 w-12 text-muted-foreground" />}
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="cop-work-request-documents-page"
        itemId="cop-work-request-documents"
        editForm={<EditForm store={store} />}
        getDefaultRow={() => {
          return {};
        }}
        addNewButtonText="Add New Cop Work Request Documents"
      />
    </PageShell>
  );
}
