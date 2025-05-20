import type { buttonVariants } from '@/components/ui/button';
import type { Table } from '@tanstack/react-table';
import type { VariantProps } from 'class-variance-authority';
import { useMemo } from 'react';
import { Personalization, useTableColumnsPersonalizationTab, type PersonalizationTab } from './personalization';

export function TablePersonalization<T extends object>({
  table,
  variant,
  className,
  pageId,
  itemId,
}: {
  table: Table<T>;
  variant?: VariantProps<typeof buttonVariants>['variant'];
  className?: string;
  pageId: string;
  itemId: string;
}) {
  const columnsTab = useTableColumnsPersonalizationTab(table);

  const tabs = useMemo((): PersonalizationTab[] => {
    return [columnsTab];
  }, [columnsTab]);

  return <Personalization className={className} tabs={tabs} pageId={pageId} itemId={itemId} variant={variant} />;
}
