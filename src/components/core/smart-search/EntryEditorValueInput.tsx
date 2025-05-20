/* Copyright (c) 2023-present Wayvo Corp. */

import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import type { RefObject } from 'react';
import type { Path } from '../mutX/ImmutableTypes';
import { DateRangeInput } from './DateRangeInput';
import { DateTimeRangeInput } from './DateTimeRangeInput';
import { EntryEditorOptionsValueInput } from './EntryEditorOptionsValueInput';
import { MultiNumberInput } from './MultiNumberInput';
import { MultiSelectInput } from './MultiSelectInput';
import { MultiTextInput } from './MultiTextInput';
import { NumberRangeInput } from './NumberRangeInput';
import { hasEditor } from './operators';
import type { Column, SelectColumn } from './types';
import { SelectInput } from './SelectInput';
import { DateInput } from '../date-field';

const YNOptions = [
  { label: 'Checked', value: 'Y' },
  { label: 'Unchecked', value: 'N' },
];

const BooleanOptions = [
  { label: 'True', value: 'true' },
  { label: 'False', value: 'false' },
];

const TFOptions = [
  { label: 'Checked', value: 'T' },
  { label: 'Unchecked', value: 'F' },
];

export interface Props<T extends object> {
  ref: RefObject<HTMLInputElement | null>;
  column: Column<T>;
  operator: string;
  onChange: (val: unknown, done?: boolean) => void;
  value: unknown;
  className?: string;
  path: Path;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function EntryEditorValueInput<T extends object>(props: Props<T>) {
  const { ref, column, operator, onChange, value, className, open, onOpenChange } = props;

  let editor: React.ReactNode = null;

  if (column && hasEditor(operator)) {
    if (column.type === 'Select') {
      if (['in', 'nin'].includes(operator)) {
        editor = (
          <MultiSelectInput
            {...props}
            value={value as string[]}
            onChange={onChange}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            column={column as SelectColumn<T, any>}
          />
        );
      } else {
        editor = (
          <SelectInput
            {...props}
            value={value as string}
            onChange={onChange}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            column={column as SelectColumn<T, any>}
          />
        );
      }
    } else if (['Text'].includes(column.type)) {
      if (['hasall', 'hasany', 'notany', 'in', 'nin'].includes(operator)) {
        editor = <MultiTextInput className={className} onChange={onChange} ref={ref} value={value as string[]} />;
      } else {
        editor = (
          <Input
            data-testid="text-input"
            ref={ref}
            className={cn(
              'w-full rounded-none border-none focus-visible:border-none focus-visible:shadow-none focus-visible:outline-none focus-visible:ring-0',
              className,
            )}
            style={{ height: '28px' }}
            type="text"
            onInput={(e) => {
              onChange(e.currentTarget.value as unknown as T);
            }}
            value={(value as string) ?? ''}
          />
        );
      }
    } else if (['Number'].includes(column.type)) {
      if (['in', 'nin'].includes(operator)) {
        editor = (
          <MultiNumberInput
            className={className}
            onChange={onChange}
            ref={ref}
            value={value as number[]}
            column={column}
          />
        );
      } else if (['bn'].includes(operator)) {
        editor = (
          <NumberRangeInput
            className={className}
            onChange={onChange}
            ref={ref}
            value={value as number[]}
            column={column}
          />
        );
      } else {
        editor = (
          <Input
            data-testid="number-input"
            ref={ref}
            className={cn(
              'h-full w-full rounded-none border-none [appearance:textfield] focus-visible:border-none focus-visible:shadow-none focus-visible:outline-none focus-visible:ring-0 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none',
              className,
            )}
            type="number"
            // style={{ height: '28px' }}
            onInput={(e) => {
              onChange((e.currentTarget.value ? Number(e.currentTarget.value) : 0) as unknown as T);
            }}
            value={(value as string) ?? ''}
          />
        );
      }
    } else if (column.type === 'Date' && !column.showTime) {
      if (['bn'].includes(operator)) {
        editor = (
          <DateRangeInput
            className={className}
            onChange={onChange}
            ref={ref}
            value={value as string[]}
            column={column}
          />
        );
      } else {
        editor = (
          <DateInput
            dataTestId="date-input"
            ref={ref}
            className={cn(
              'h-full w-full border-none focus-visible:border-none focus-visible:shadow-none focus-visible:outline-none focus-visible:ring-0',
              className,
            )}
            onChange={onChange}
            value={value as string}
          />
        );
        // editor = (
        //   <DateField
        //     value={value ? parseISO(value as string) : undefined}
        //     onChange={(value) => {
        //       console.log('value', value?.toISOString());
        //       onChange(value?.toISOString() as unknown as T);
        //     }}
        //     className="border-none p-0"
        //   />
        // );
      }
    } else if (column.type === 'Date' && column.showTime) {
      if (['bn'].includes(operator)) {
        editor = (
          <DateTimeRangeInput
            className={className}
            onChange={onChange}
            ref={ref}
            value={value as string[]}
            column={column}
          />
        );
      } else {
        editor = (
          <Input
            data-testid="datetime-input"
            style={{ height: '28px' }}
            ref={ref}
            className={cn(
              'flex-1 border-none focus-visible:border-none focus-visible:shadow-none focus-visible:outline-none focus-visible:ring-0',
              className,
            )}
            type="datetime-local"
            onInput={(e) => {
              const val = e.currentTarget.value ? new Date(e.currentTarget.value).toISOString() : undefined;
              onChange(val as unknown as T);
            }}
            value={value ? format(parseISO(value as string), `yyyy-MM-dd'T'hh:mm`) : ''}
          />
        );
      }
    } else if (['YN', 'TF'].includes(column.type)) {
      editor = (
        <EntryEditorOptionsValueInput
          {...props}
          options={column.type === 'YN' ? YNOptions : TFOptions}
          value={value as string}
          ref={ref as RefObject<HTMLButtonElement>}
          open={open}
          onOpenChange={onOpenChange}
        />
      );
    } else if (column.type === 'Boolean') {
      editor = (
        <EntryEditorOptionsValueInput
          {...props}
          options={BooleanOptions}
          value={value ? 'true' : 'false'}
          ref={ref as RefObject<HTMLButtonElement>}
          open={open}
          onOpenChange={onOpenChange}
          onChange={(val, done) => {
            onChange(val === 'true', done);
          }}
        />
      );
    }
  }

  return editor;
}
