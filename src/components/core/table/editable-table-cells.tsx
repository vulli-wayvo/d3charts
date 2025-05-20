import { Input } from '@/components/ui/input';
import type { Store } from '@/lib/core/common/types/Store';
import { cn } from '@/lib/utils';
import type { CellContext } from '@tanstack/react-table';
import { useEffect, useState } from 'react';
import { useCurrentRowId, useRowValue, useValue, useValueSetter } from '../hooks/useStoreHooks';
import TableCell, { DirtyCellIndicator } from './table-cell';
import { DateInput } from '../date-field';

export function EditableNumberCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    currency?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { row, store, disabled } = props;
  const currentRowId = useCurrentRowId(store);
  const rowId = row.id;
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (focused && currentRowId !== rowId) {
      setFocused(false);
    }
  }, [focused, currentRowId, rowId]);

  if (currentRowId !== rowId || disabled) {
    return (
      <div
        className="h-full w-full"
        onClickCapture={() => {
          setFocused(true);
        }}
      >
        <TableCell {...props} type="Number" className="cursor-text" />
      </div>
    );
  }

  return <NumberInputCell {...props} autoFocus={focused} />;
}

function NumberInputCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    autoFocus?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { attributeCode, className, disabled, store, autoFocus, row } = props;
  const value = useRowValue(store, row.id, attributeCode);
  const onChange = useValueSetter(store, attributeCode);

  return (
    <DirtyCellIndicator rowId={row.id} store={store} attributeCode={attributeCode}>
      <Input
        type="number"
        value={value ?? ''}
        className={cn('relative h-full rounded-none bg-background px-2 py-0 text-right', className)}
        onChange={(e) => {
          const value = Number(e.target.value);
          if (Number.isNaN(value)) {
            return;
          }
          onChange(value);
        }}
        disabled={disabled}
        autoFocus={autoFocus}
        onFocus={(e) => {
          e.target.select();
        }}
      />
    </DirtyCellIndicator>
  );
}

export function EditableTextCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { row, store, disabled } = props;
  const currentRowId = useCurrentRowId(store);
  const rowId = row.id;
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (focused && currentRowId !== rowId) {
      setFocused(false);
    }
  }, [focused, currentRowId, rowId]);

  if (currentRowId !== rowId || disabled) {
    return (
      <div
        className="h-full w-full"
        onClickCapture={() => {
          setFocused(true);
        }}
      >
        <TableCell {...props} type="Text" />
      </div>
    );
  }

  return <TextInputCell {...props} autoFocus={focused} />;
}

function TextInputCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    autoFocus?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { attributeCode, className, disabled, store, autoFocus, row } = props;
  const value = useValue(store, attributeCode);
  const onChange = useValueSetter(store, attributeCode);

  return (
    <DirtyCellIndicator rowId={row.id} store={store} attributeCode={attributeCode}>
      <Input
        type="text"
        value={value ?? ''}
        className={cn('h-full rounded-none bg-background px-2 py-0', className)}
        onChange={(e) => {
          onChange(e.target.value);
        }}
        disabled={disabled}
        autoFocus={autoFocus}
        onFocus={(e) => {
          e.target.select();
        }}
      />
    </DirtyCellIndicator>
  );
}

export function EditableYNCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { row, store, attributeCode, disabled } = props;
  const rowId = row.id;
  const value = useValue(store, attributeCode);

  return (
    <div
      className={cn('h-full w-full', !disabled && 'cursor-pointer')}
      onClickCapture={() => {
        if (disabled) {
          return;
        }
        store.setValue(attributeCode, value === 'Y' ? 'N' : 'Y', rowId);
      }}
    >
      <TableCell {...props} type="YN" />
    </div>
  );
}

export function EditableBooleanCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { row, store, attributeCode, disabled } = props;
  const rowId = row.id;
  const value = useValue(store, attributeCode);

  return (
    <div
      className={cn('h-full w-full', !disabled && 'cursor-pointer')}
      onClickCapture={() => {
        if (disabled) {
          return;
        }
        store.setValue(attributeCode, !value, rowId);
      }}
    >
      <TableCell {...props} type="Boolean" />
    </div>
  );
}

export function EditableTFCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { row, store, attributeCode, disabled } = props;
  const rowId = row.id;
  const value = useValue(store, attributeCode);

  return (
    <div
      className={cn('h-full w-full', !disabled && 'cursor-pointer')}
      onClickCapture={() => {
        if (disabled) {
          return;
        }
        store.setValue(attributeCode, value === 'T' ? 'F' : 'T', rowId);
      }}
    >
      <TableCell {...props} type="TF" />
    </div>
  );
}

export function EditableDateCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { row, store, disabled } = props;
  const currentRowId = useCurrentRowId(store);
  const rowId = row.id;
  const [focused, setFocused] = useState(false);
  useEffect(() => {
    if (focused && currentRowId !== rowId) {
      setFocused(false);
    }
  }, [focused, currentRowId, rowId]);

  if (currentRowId !== rowId || disabled) {
    return (
      <div
        className="h-full w-full"
        onClickCapture={() => {
          setFocused(true);
        }}
      >
        <TableCell {...props} type="Date" />
      </div>
    );
  }

  return <DateInputCell {...props} autoFocus={focused} />;
}

function DateInputCell(
  props: {
    disabled?: boolean;
    attributeCode: string;
    className?: string;
    autoFocus?: boolean;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    store: Store<any>;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } & CellContext<any, unknown>,
) {
  const { attributeCode, className, disabled, store, autoFocus, row } = props;
  const value = useValue(store, attributeCode);
  const onChange = useValueSetter(store, attributeCode);

  return (
    <DirtyCellIndicator rowId={row.id} store={store} attributeCode={attributeCode}>
      <DateInput
        value={value ?? ''}
        className={cn('h-full rounded-none bg-background px-2 py-0', className)}
        onChange={(value) => {
          onChange(value);
        }}
        disabled={disabled}
        autoFocus={autoFocus}
      />
    </DirtyCellIndicator>
  );
}
