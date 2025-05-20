import { camelCase, kebabCase, startCase } from 'lodash-es';
import type { State } from '../../types';

export default ({ dsName }: State) => {
  const dsTitle = startCase(camelCase(dsName));
  const alias = kebabCase(dsName);

  return `/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { Button } from '@/components/ui/button';
import PageShell from '@/components/core/page/page-shell';
import SimplePageTemplate from '@/components/core/page/simple-page-template';
import use${dsName}SmartSearchColumns from './hooks/smart-search-columns';
import use${dsName}TableColumns from './hooks/table-columns';
import { use${dsName}Store } from './hooks/use-store';

export default function ${dsName}PageContent() {
  const store = use${dsName}Store();
  const smartSearchColumns = use${dsName}SmartSearchColumns();
  const tableColumns = use${dsName}TableColumns(store);

  return (
    <PageShell title="${dsTitle}" headerEndContent={<Button variant="default">Change Me!</Button>}>
      <SimplePageTemplate
        store={store}
        smartSearchColumns={smartSearchColumns}
        tableColumns={tableColumns}
        pageId="${alias}-page"
        itemId="${alias}"
        headerEndContent={
          <Button className="h-[46px]" variant="secondary">
            Change Me!
          </Button>
        }
      />
    </PageShell>
  );
}
`;
};
