/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import type { TF, YN } from '@/lib/core/common/ds/types/YN';
import { format, parseISO } from 'date-fns';
import { CalendarIcon, Loader2 } from 'lucide-react';
import { memo, useEffect, useId, useRef } from 'react';
import { AsyncComboboxField, ComboboxField, type AsyncComboboxFieldProps, type ComboboxFieldProps } from '../combobox';
import { Textarea } from '@/components/ui/textarea';
import { DateInput as DateField, TimeInput as TimeField } from '../date-field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  AsyncMultiComboboxField,
  MultiComboboxField,
  type AsyncMultiComboboxFieldProps,
  type MultiComboboxFieldProps,
} from '../multi-combobox';
import { isEmpty } from '@/lib/core/common/isEmpty';

export function InputShell({
  label,
  disabled = false,
  labelOnTop = false,
  helpText,
  required = false,
  children,
  className,
}: {
  label?: string;
  disabled?: boolean;
  labelOnTop?: boolean;
  helpText?: string;
  required?: boolean;
  children: (props: { id: string; required: boolean; disabled: boolean }) => React.ReactNode;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn('grid items-center', labelOnTop ? 'grid-cols-1 gap-2' : 'grid-cols-3 gap-4', className)}>
      <Label htmlFor={id} className={cn(labelOnTop ? 'text-left' : 'text-right', disabled && 'text-muted-foreground')}>
        {label} {required && <span className="font-bold">*</span>}
      </Label>
      {children({ id, required, disabled })}
      {helpText && <p className={cn('text-muted-foreground text-sm', !labelOnTop && 'col-span-2')}>{helpText}</p>}
    </div>
  );
}

function TextInputComponent({
  value,
  onChange,
  label,
  disabled = false,
  labelOnTop = false,
  placeholder = '',
  multiline = false,
  helpText,
  required = false,
  className,
  rightIcon,
}: {
  value?: string | null;
  onChange?: (value: string) => void;
  label: string;
  disabled?: boolean;
  labelOnTop?: boolean;
  placeholder?: string;
  multiline?: boolean;
  helpText?: string;
  required?: boolean;
  className?: string;
  rightIcon?: React.ReactNode;
}) {
  const Component = multiline ? Textarea : Input;
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <>
          <Component
            id={id}
            value={value ?? ''}
            className={labelOnTop ? 'col-span-1' : 'col-span-2'}
            onChange={(e) => {
              onChange?.(e.target.value);
            }}
            disabled={disabled}
            placeholder={placeholder}
            required={required}
          />
          {rightIcon && <div className="absolute top-0 right-1 bottom-0 flex items-center">{rightIcon}</div>}
        </>
      )}
    </InputShell>
  );
}

function NumberInputComponent({
  value,
  onChange,
  label,
  disabled = false,
  labelOnTop = false,
  placeholder = '',
  helpText,
  required = false,
  className,
}: {
  value?: number | null;
  onChange?: (value: number | undefined) => void;
  label: string;
  disabled?: boolean;
  labelOnTop?: boolean;
  placeholder?: string;
  helpText?: string;
  required?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (el && el.value !== (value?.toString() ?? '')) {
      el.value = value?.toString() ?? '';
    }
  }, [value]);
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <Input
          ref={ref}
          id={id}
          type="number"
          defaultValue={value ?? ''}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          onChange={(e) => {
            if (isEmpty(e.target.value)) {
              if (onChange) {
                onChange(undefined);
              }
              return;
            }
            const value = Number(e.target.value);
            if (Number.isNaN(value)) {
              return;
            }
            onChange?.(value);
          }}
          disabled={disabled}
          placeholder={placeholder}
          required={required}
        />
      )}
    </InputShell>
  );
}

function YNInputComponent({
  value,
  onChange,
  label,
  labelOnTop = false,
  disabled = false,
  helpText,
  className,
  boxLabel,
}: {
  value?: YN | null;
  onChange: (value: YN) => void;
  label?: string;
  labelOnTop?: boolean;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  boxLabel?: string;
}) {
  return (
    <InputShell label={label} labelOnTop={labelOnTop} disabled={disabled} helpText={helpText} className={className}>
      {({ id, disabled }) => (
        <div className={cn('flex items-center gap-2', labelOnTop ? 'col-span-1' : 'col-span-2')}>
          <Checkbox
            id={id}
            checked={value === 'Y'}
            onCheckedChange={(checked) => {
              onChange(checked ? 'Y' : 'N');
            }}
            disabled={disabled}
          />
          {boxLabel && (
            <Label htmlFor={id} className="text-left">
              {boxLabel}
            </Label>
          )}
        </div>
      )}
    </InputShell>
  );
}

function TFInputComponent({
  value,
  onChange,
  label,
  labelOnTop = false,
  disabled = false,
  helpText,
  className,
  boxLabel,
}: {
  value?: TF;
  onChange: (value: TF) => void;
  label?: string;
  labelOnTop?: boolean;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  boxLabel?: string;
}) {
  return (
    <InputShell label={label} labelOnTop={labelOnTop} disabled={disabled} helpText={helpText} className={className}>
      {({ id, disabled }) => (
        <div className={cn('flex items-center gap-2', labelOnTop ? 'col-span-1' : 'col-span-2')}>
          <Checkbox
            id={id}
            checked={value === 'T'}
            onCheckedChange={(checked) => {
              onChange(checked ? 'T' : 'F');
            }}
            disabled={disabled}
          />
          {boxLabel && (
            <Label htmlFor={id} className="text-left">
              {boxLabel}
            </Label>
          )}
        </div>
      )}
    </InputShell>
  );
}

function DatePickerComponent({
  value,
  onChange,
  label,
  labelOnTop = false,
  disabled = false,
  helpText,
  required = false,
  className,
}: {
  value?: string | null;
  onChange?: (value?: string) => void;
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
  helpText?: string;
  required?: boolean;
  className?: string;
}) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, disabled }) => (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              id={id}
              variant={'outline'}
              className={cn(
                'pl-3 text-left font-normal',
                !value && 'text-muted-foreground',
                labelOnTop ? 'col-span-1' : 'col-span-2',
              )}
              disabled={disabled}
            >
              {value ? format(parseISO(value), 'MM/dd/yyyy') : <span>Pick a date</span>}
              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={value ? parseISO(value) : undefined}
              onSelect={(date) => onChange?.(date ? date.toISOString() : undefined)}
              required={false}
            />
          </PopoverContent>
        </Popover>
      )}
    </InputShell>
  );
}

function DateInputComponent({
  value,
  onChange,
  label,
  labelOnTop = false,
  disabled = false,
  placeholder = '',
  onFocus,
  onBlur,
  helpText,
  required = false,
  className,
  min,
  max,
}: {
  value: string | null;
  onChange?: (value?: string) => void;
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
  placeholder?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  helpText?: string;
  required?: boolean;
  className?: string;
  min?: string;
  max?: string;
}) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, disabled }) => (
        <DateField
          id={id}
          value={value ?? ''}
          onChange={onChange}
          disabled={disabled}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          placeholder={placeholder}
          onFocus={onFocus}
          onBlur={onBlur}
          min={min}
          max={max}
        />
      )}
    </InputShell>
  );
}

function TimeInputComponent({
  value,
  onChange,
  label,
  labelOnTop = false,
  disabled = false,
  placeholder = '',
  onFocus,
  onBlur,
  helpText,
  required = false,
  className,
  step,
}: {
  value: string | null;
  onChange?: (value?: string) => void;
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
  placeholder?: string;
  onFocus?: React.FocusEventHandler<HTMLInputElement>;
  onBlur?: React.FocusEventHandler<HTMLInputElement>;
  helpText?: string;
  required?: boolean;
  className?: string;
  step?: number;
}) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, disabled }) => (
        <TimeField
          id={id}
          value={value ?? ''}
          onChange={onChange}
          disabled={disabled}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          placeholder={placeholder}
          onFocus={onFocus}
          onBlur={onBlur}
          step={step}
        />
      )}
    </InputShell>
  );
}

function BooleanInputComponent({
  value,
  onChange,
  label,
  labelOnTop = false,
  disabled = false,
  helpText,
  className,
  boxLabel,
}: {
  value?: boolean;
  onChange: (value: boolean) => void;
  label?: string;
  labelOnTop?: boolean;
  disabled?: boolean;
  helpText?: string;
  className?: string;
  boxLabel?: string;
}) {
  return (
    <InputShell label={label} labelOnTop={labelOnTop} disabled={disabled} helpText={helpText} className={className}>
      {({ id, disabled }) => (
        <div className={cn('flex items-center gap-2', labelOnTop ? 'col-span-1' : 'col-span-2')}>
          <Checkbox id={id} checked={value} onCheckedChange={onChange} disabled={disabled} />
          {boxLabel && (
            <Label htmlFor={id} className="text-left">
              {boxLabel}
            </Label>
          )}
        </div>
      )}
    </InputShell>
  );
}

type AsyncComboboxInputProps<T extends object> = AsyncComboboxFieldProps<T> & {
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
};

function AsyncComboboxInputComponent<T extends object>({
  value,
  label,
  getValue,
  getLabel,
  onSelect,
  getOptions,
  groupHeading,
  searchPlaceholder,
  placeholder,
  emptyText,
  labelOnTop = false,
  disabled = false,
  required = false,
  minSearchLength = 3,
  getOptionForValue,
  helpText,
  disableSortByLabel,
  className,
}: AsyncComboboxInputProps<T>) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <AsyncComboboxField
          id={id}
          value={value}
          placeholder={placeholder}
          getOptions={getOptions}
          getValue={getValue}
          getLabel={getLabel}
          onSelect={onSelect}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          groupHeading={groupHeading}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          disabled={disabled}
          required={required}
          minSearchLength={minSearchLength}
          getOptionForValue={getOptionForValue}
          disableSortByLabel={disableSortByLabel}
        />
      )}
    </InputShell>
  );
}

type ComboboxInputProps<T extends object> = ComboboxFieldProps<T> & {
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
};

function ComboboxInputComponent<T extends object>({
  value,
  label,
  getValue,
  getLabel,
  onSelect,
  options,
  groupHeading,
  searchPlaceholder,
  placeholder,
  emptyText,
  labelOnTop = false,
  disabled = false,
  required = false,
  isLoading,
  helpText,
  disableSortByLabel,
  className,
}: ComboboxInputProps<T>) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <ComboboxField
          id={id}
          value={value}
          placeholder={placeholder}
          options={options}
          getValue={getValue}
          getLabel={getLabel}
          onSelect={onSelect}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          groupHeading={groupHeading}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          disabled={disabled}
          required={required}
          isLoading={isLoading}
          disableSortByLabel={disableSortByLabel}
        />
      )}
    </InputShell>
  );
}

type AsyncMultiComboboxInputProps<T extends object> = AsyncMultiComboboxFieldProps<T> & {
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
};

function AsyncMultiComboboxInputComponent<T extends object>({
  value,
  label,
  getValue,
  getLabel,
  onSelect,
  getOptions,
  groupHeading,
  searchPlaceholder,
  placeholder,
  emptyText,
  labelOnTop = false,
  disabled = false,
  required = false,
  minSearchLength = 3,
  getOptionsForValue,
  helpText,
  disableSortByLabel,
  className,
}: AsyncMultiComboboxInputProps<T>) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <AsyncMultiComboboxField
          id={id}
          value={value}
          placeholder={placeholder}
          getOptions={getOptions}
          getValue={getValue}
          getLabel={getLabel}
          onSelect={onSelect}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          groupHeading={groupHeading}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          disabled={disabled}
          required={required}
          minSearchLength={minSearchLength}
          getOptionsForValue={getOptionsForValue}
          disableSortByLabel={disableSortByLabel}
        />
      )}
    </InputShell>
  );
}

type MultiComboboxInputProps<T> = MultiComboboxFieldProps<T> & {
  label: string;
  labelOnTop?: boolean;
  disabled?: boolean;
};

function MultiComboboxInputComponent<T>({
  value,
  label,
  getValue,
  getLabel,
  onSelect,
  options,
  groupHeading,
  searchPlaceholder,
  placeholder,
  emptyText,
  labelOnTop = false,
  disabled = false,
  required = false,
  isLoading,
  helpText,
  disableSortByLabel,
  className,
}: MultiComboboxInputProps<T>) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <MultiComboboxField
          id={id}
          value={value}
          placeholder={placeholder}
          options={options}
          getValue={getValue}
          getLabel={getLabel}
          onSelect={onSelect}
          className={labelOnTop ? 'col-span-1' : 'col-span-2'}
          groupHeading={groupHeading}
          searchPlaceholder={searchPlaceholder}
          emptyText={emptyText}
          disabled={disabled}
          required={required}
          isLoading={isLoading}
          disableSortByLabel={disableSortByLabel}
        />
      )}
    </InputShell>
  );
}

function SelectInputComponent<T extends object>({
  value,
  label,
  getValue,
  getLabel,
  onSelect,
  options,
  placeholder,
  labelOnTop = false,
  disabled = false,
  required = false,
  isLoading,
  helpText,
  groupHeading,
  className,
}: ComboboxInputProps<T>) {
  return (
    <InputShell
      label={label}
      labelOnTop={labelOnTop}
      disabled={disabled}
      helpText={helpText}
      required={required}
      className={className}
    >
      {({ id, required, disabled }) => (
        <Select
          required={required}
          disabled={disabled}
          onValueChange={(value) => onSelect(value === 'NONE' ? undefined : value)}
          value={value ?? ''}
        >
          <SelectTrigger id={id}>
            <div className="truncate whitespace-nowrap">
              <SelectValue placeholder={placeholder} />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {groupHeading && <SelectLabel>{groupHeading}</SelectLabel>}
              {isLoading && (
                <SelectItem value="NONE">
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading...
                </SelectItem>
              )}
              {options?.map((option) => (
                <SelectItem key={getValue(option)} value={getValue(option)}>
                  {getLabel(option)}
                </SelectItem>
              ))}
              {!required && <SelectItem value="NONE">None</SelectItem>}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
    </InputShell>
  );
}

export const TextInput = memo(TextInputComponent);
export const NumberInput = memo(NumberInputComponent);
export const YNInput = memo(YNInputComponent);
export const TFInput = memo(TFInputComponent);
export const DatePicker = memo(DatePickerComponent);
export const DateInput = memo(DateInputComponent);
export const TimeInput = memo(TimeInputComponent);
export const BooleanInput = memo(BooleanInputComponent);
export const AsyncComboboxInput = memo(AsyncComboboxInputComponent) as <T extends object>(
  props: AsyncComboboxInputProps<T>,
) => React.ReactNode;
export const ComboboxInput = memo(ComboboxInputComponent) as <T extends object>(
  props: ComboboxInputProps<T>,
) => React.ReactNode;
export const AsyncMultiComboboxInput = memo(AsyncMultiComboboxInputComponent) as <T extends object>(
  props: AsyncMultiComboboxInputProps<T>,
) => React.ReactNode;
export const MultiComboboxInput = memo(MultiComboboxInputComponent) as <T>(
  props: MultiComboboxInputProps<T>,
) => React.ReactNode;
export const SelectInput = memo(SelectInputComponent) as <T extends object>(
  props: ComboboxInputProps<T>,
) => React.ReactNode;
