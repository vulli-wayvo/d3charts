import type { AttributeType } from '@/lib/core/common/ds/types/AttributeType';
import { cn } from '@/lib/utils';
import type { AccessorKeyColumnDef, CellContext } from '@tanstack/react-table';
import { format, parseISO } from 'date-fns';
import { CheckSquare, Square } from 'lucide-react';
import { useCurrentRowId, useIsRowAttributeDirty, useRowValue } from '../hooks/useStoreHooks';
import { useCurrentStore } from '../page/RowIdProvider';
import type { StringKeyof } from '@/lib/core/common/ds/types/filter';
import type { Store } from '@/lib/core/common/types/Store';
import { formatCurrency } from '../utils/formatCurrency';
import { memo, type CSSProperties, type MouseEvent, type ReactNode } from 'react';

function CurrentRowIndicatorCell<T extends object>({ store, id }: { store: Store<T>; id: string }) {
  const currentRowId = useCurrentRowId(store);
  if (currentRowId !== id) {
    return null;
  }
  return <div className="h-full w-1 bg-primary" />;
}

export function makeCurrentRowIndicatorColumn<T extends object>(store: Store<T>): AccessorKeyColumnDef<T> {
  return {
    accessorKey: 'x',
    meta: {
      isCurrentRowIndicator: true,
    },
    size: 4,
    cell: ({ row }) => <CurrentRowIndicatorCell id={row.id} store={store} />,
  };
}

export function DirtyCellIndicator<T extends object>(props: {
  attributeCode: StringKeyof<T>;
  className?: string;
  store: Store<T>;
  rowId: string;
  children: ReactNode;
  dataTip?: string;
  style?: CSSProperties;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}) {
  const { attributeCode, className, children, store, rowId, dataTip, style, onClick } = props;
  const isDirty = useIsRowAttributeDirty(store, rowId, attributeCode);

  return (
    <div
      role="button"
      tabIndex={onClick ? 0 : undefined}
      className={cn(
        'relative flex h-full w-full items-center overflow-hidden',
        isDirty &&
          "before:absolute before:top-0 before:left-0 before:z-1 before:h-0 before:w-0 before:border-[3px] before:border-t-red-500 before:border-r-transparent before:border-b-transparent before:border-l-red-500 before:border-solid before:p-0 before:align-top before:content-['']",
        className,
      )}
      data-tip={(dataTip?.length ?? 0) > 20 ? dataTip : undefined}
      style={style}
      onClick={onClick}
    >
      {children}
    </div>
  );
}

export function Cell<T extends object>({
  className,
  children,
  dataTip,
  attributeCode,
  store,
  rowId,
  style,
  onClick,
}: {
  className?: string;
  children?: ReactNode;
  dataTip?: string;
  attributeCode: StringKeyof<T>;
  store: Store<T>;
  rowId: string;
  style?: CSSProperties;
  onClick?: (e: MouseEvent<HTMLDivElement>) => void;
}) {
  return (
    <DirtyCellIndicator
      className={cn('flex cursor-default items-center px-2', className)}
      dataTip={dataTip}
      attributeCode={attributeCode}
      store={store}
      rowId={rowId}
      style={style}
      onClick={onClick}
    >
      {children}
    </DirtyCellIndicator>
  );
}

function TableCell({
  type,
  attributeCode,
  className,
  row,
  currency,
}: {
  type: AttributeType;
  attributeCode: string;
  className?: string;
  currency?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} & CellContext<any, unknown>) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const store = useCurrentStore<any>();
  if (!store) {
    throw new Error('Store not found');
  }
  const value = useRowValue(store, row.id, attributeCode);
  if (value == null && !['Boolean', 'YN', 'TF'].includes(type)) {
    return <Cell className={className} attributeCode={attributeCode} store={store} rowId={row.id} />;
  }
  switch (type) {
    case 'Date':
      return (
        <Cell className={className} attributeCode={attributeCode} store={store} rowId={row.id}>
          {format(parseISO(value as string), 'MM/dd/yyyy')}
        </Cell>
      );
    case 'Boolean':
      return (
        <Cell className={cn('justify-center', className)} attributeCode={attributeCode} store={store} rowId={row.id}>
          {value ? <CheckSquare className="size-4" /> : <Square className="size-4" />}
        </Cell>
      );
    case 'YN':
      return (
        <Cell
          className={cn('justify-center text-muted-foreground', className)}
          attributeCode={attributeCode}
          store={store}
          rowId={row.id}
        >
          {value === 'Y' ? <CheckSquare className="size-4" /> : <Square className="size-4" />}
        </Cell>
      );
    case 'TF':
      return (
        <Cell className={cn('justify-center', className)} attributeCode={attributeCode} store={store} rowId={row.id}>
          {value === 'T' ? <CheckSquare className="size-4" /> : <Square className="size-4" />}
        </Cell>
      );
    case 'Number': {
      let displayValue = '';
      if (currency) {
        displayValue = formatCurrency(value as number);
      } else {
        displayValue = String(value ?? '');
      }
      return (
        <Cell className={cn('justify-end', className)} attributeCode={attributeCode} store={store} rowId={row.id}>
          <span className="truncate">{displayValue}</span>
        </Cell>
      );
    }
    case 'Text':
      return (
        <Cell
          className={className}
          dataTip={value as string}
          attributeCode={attributeCode}
          store={store}
          rowId={row.id}
        >
          <span className="truncate">{value as string}</span>
        </Cell>
      );
    case 'JSON': {
      const json = JSON.stringify(value);
      return (
        <Cell className={className} dataTip={json} attributeCode={attributeCode} store={store} rowId={row.id}>
          <span className="truncate">{json}</span>
        </Cell>
      );
    }
    default:
      return (
        <Cell className={className} attributeCode={attributeCode} store={store} rowId={row.id}>
          {String(value)}
        </Cell>
      );
  }
}

export default memo(TableCell);
