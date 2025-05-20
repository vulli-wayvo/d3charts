'use client';

import { useSortState } from '@/components/core/hooks/useStoreHooks';
import type { AttributeType } from '@/lib/core/common/ds/types/AttributeType';
import type { Store } from '@/lib/core/common/types/Store';
import { cn } from '@/lib/utils';
import type { Column, Header, Table } from '@tanstack/react-table';
import {
  ArrowDown01,
  ArrowDownAZ,
  ArrowDownNarrowWide,
  ArrowUp10,
  ArrowUpDown,
  ArrowUpWideNarrow,
  ArrowUpZA,
} from 'lucide-react';
import { useCallback, useState } from 'react';
import { WaveDots } from '../common/WaveDots';
import type { SortDirection } from '../pivot/PivotTypes';
import SortMenu from '../common/SortMenu';

export default function HeaderCell({
  store,
  title,
  accessorKey,
  type,
  className,
  isEditable,
  column,
  sortable = true,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  store: Store<any>;
  title: string;
  accessorKey: string;
  type: AttributeType;
  className?: string;
  isEditable?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  table: Table<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  header: Header<any, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  column: Column<any, unknown>;
  sortable?: boolean;
}) {
  const sortState = useSortState(store, accessorKey);
  const [isSorting, setIsSorting] = useState(false);
  let sortIcon = <ArrowUpDown />;
  if (sortState != null) {
    switch (type) {
      case 'YN':
      case 'TF':
      case 'Boolean':
        sortIcon = sortState === 1 ? <ArrowDownNarrowWide /> : <ArrowUpWideNarrow />;
        break;
      case 'Number':
        sortIcon = sortState === 1 ? <ArrowDown01 /> : <ArrowUp10 />;
        break;
      default:
        sortIcon = sortState === 1 ? <ArrowDownAZ /> : <ArrowUpZA />;
        break;
    }
  }

  const handleSort = useCallback(
    async (newSortState?: SortDirection) => {
      setIsSorting(true);
      try {
        await store.sort({ [accessorKey]: newSortState ? (newSortState === 'ascending' ? 1 : -1) : undefined });
      } finally {
        setIsSorting(false);
      }
    },
    [store, accessorKey],
  );

  return (
    <div
      className={cn(
        'group/header relative flex h-full w-full items-center gap-2 rounded-none p-0 px-2 hover:bg-transparent hover:text-table-header-foreground dark:hover:bg-transparent',
        {
          'justify-center': ['YN', 'TF', 'Boolean'].includes(type),
          'justify-end': type === 'Number',
          'justify-between': !['YN', 'TF', 'Boolean', 'Number'].includes(type),
          'border-t-2 border-t-yellow-500 bg-yellow-50 dark:border-t-yellow-900 dark:bg-yellow-950': isEditable,
        },
        className,
      )}
    >
      <span className="truncate">{title}</span>
      {sortable && (!column?.getIsResizing() || sortState != null || isSorting) && (
        <SortMenu
          sortDirection={sortState ? (sortState === 1 ? 'ascending' : 'descending') : undefined}
          onSort={handleSort}
          className={cn(
            'mr-2 flex shrink-0 transition-all duration-200 hover:bg-table-header-accent [&[data-state=open]]:flex',
            {
              'hidden group-hover/header:flex': sortState == null && !isSorting,
            },
          )}
          sortIcon={isSorting ? <WaveDots active /> : sortIcon}
        />
      )}
    </div>
  );
}
