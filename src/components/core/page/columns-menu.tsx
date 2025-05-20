/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import useWhyDidYouUpdate from '@/components/core/hooks/useWhyDidYouUpdate';
import type { buttonVariants } from '@/components/ui/button';
import type { Table } from '@tanstack/react-table';
import type { VariantProps } from 'class-variance-authority';
import { memo, useState } from 'react';
import { ReorderableCombobox } from '../common/reorderable-combobox';

function ColumnsMenu<T extends object>({
  table,
  variant,
}: {
  table: Table<T>;
  variant?: VariantProps<typeof buttonVariants>['variant'];
}) {
  useWhyDidYouUpdate('ColumnsMenu', { table });
  const [, forceUpdate] = useState(0);
  const columnOrder = table.getState().columnOrder;

  const options = table
    .getAllColumns()
    // @ts-expect-error isCurrentRowIndicator is a custom meta property
    .filter((column) => column.getCanHide() && !column.columnDef.meta?.isCurrentRowIndicator)
    .map((column) => ({
      value: column.id,
      label: (column.columnDef.meta as { label: string })?.label ?? column.id,
    }));

  return (
    <ReorderableCombobox
      options={options}
      values={columnOrder}
      onChange={(keys) => {
        table.setColumnOrder(keys);
        forceUpdate((prev) => prev + 1);
      }}
      onToggle={(value, isSelected) => {
        table.getColumn(value)?.toggleVisibility(isSelected);
      }}
      emptyMessage="No columns found"
      placeholder="Columns"
      getDisplayLabel={() => {
        if (columnOrder.length === options.length) {
          return 'Columns (All)';
        }
        return `Columns (${columnOrder.length}/${options.length})`;
      }}
      variant={variant}
    />
  );
}

export default memo(ColumnsMenu);
