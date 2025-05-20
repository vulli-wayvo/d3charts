'use client';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandLoading,
} from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getErrorMessage } from '@/lib/core/common/error';
import { cn } from '@/lib/utils';
import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';

export type MultiComboboxProps<T> = {
  bottomGroup?: React.ReactNode;
  className?: string;
  dataTestId?: string;
  disabled?: boolean;
  emptyText?: string;
  getLabel: (option: T) => string;
  getOptions?: (filter: string) => Promise<readonly T[]>;
  getValue: (option: T) => string;
  groupHeading?: string;
  id?: string;
  minSearchLength?: number;
  onOpenChange?: (open: boolean) => void;
  onSelect: (value: string[], option: T[]) => void;
  open?: boolean;
  options?: readonly T[];
  placeholder?: string;
  required?: boolean;
  searchPlaceholder?: string;
  value: string[];
  isLoading?: boolean;
  getOptionsForValue?: (value: string[]) => Promise<T[]>;
  helpText?: string;
  disableSortByLabel?: boolean;
};

export function MultiCombobox<T>(props: MultiComboboxProps<T>) {
  const {
    bottomGroup,
    className,
    dataTestId,
    disabled,
    emptyText = 'No options found',
    getLabel,
    getOptions,
    getValue,
    groupHeading,
    id,
    minSearchLength = 3,
    onOpenChange,
    onSelect,
    open,
    placeholder = 'Select options...',
    required,
    searchPlaceholder = 'Search for an option...',
    value,
    isLoading: isLoadingProp,
    getOptionsForValue,
    disableSortByLabel = false,
  } = props;

  const [filter, setFilter] = useState('');
  const [options, setOptions] = useState<readonly T[]>(props.options ?? []);
  const [selectedOptions, setSelectedOptions] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(isLoadingProp ?? false);
  const deferredFilter = useDeferredValue(filter);

  useEffect(() => {
    if (isLoadingProp != null) {
      setIsLoading(isLoadingProp);
    }
  }, [isLoadingProp]);

  useEffect(() => {
    if (!getOptions || deferredFilter.length < minSearchLength) return;
    setIsLoading(true);
    getOptions(deferredFilter)
      .then(setOptions)
      .catch((error) => {
        console.error(error);
        toast.error(`Error fetching options: ${getErrorMessage(error)}`);
      })
      .finally(() => setIsLoading(false));
  }, [deferredFilter, getOptions, minSearchLength]);

  useEffect(() => {
    if (disableSortByLabel) return;
    setOptions([...(props.options ?? [])].sort((a, b) => getLabel(a).localeCompare(getLabel(b))));
  }, [getLabel, props.options, disableSortByLabel]);

  useEffect(() => {
    if (!value.length) {
      setSelectedOptions([]);
      return;
    }
    const selectedOptions = value.map((v) => options.find((o) => getValue(o) === v) ?? ({} as T));
    if (selectedOptions) {
      setSelectedOptions(selectedOptions);
    } else if (options.length === 0) {
      getOptionsForValue?.(value).then((options) => {
        if (options) {
          setSelectedOptions(options);
        }
      });
    }
  }, [options, value, getValue, getOptionsForValue]);

  const filteredOptions = useMemo(() => {
    if (!filter) return options;
    return options.filter((o) => getLabel(o).toLowerCase().includes(filter.toLowerCase()));
  }, [filter, options, getLabel]);

  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn('justify-between', className)}
          data-testid={dataTestId}
          disabled={disabled}
        >
          <span className="overflow-hidden text-ellipsis">
            {value.length > 0 ? selectedOptions.map((o) => getLabel(o)).join(', ') : placeholder}
          </span>
          <ChevronsUpDown className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" onWheel={(e) => e.stopPropagation()}>
        <Command shouldFilter={false} className="min-w-[var(--radix-popper-anchor-width)]">
          <CommandInput value={filter} placeholder={searchPlaceholder} className="h-9" onValueChange={setFilter} />
          <CommandList className="max-h-[calc(var(--radix-popper-available-height)-56px)] overflow-y-auto">
            {isLoading && (
              <CommandLoading>
                <div className="flex flex-row items-center gap-2">
                  <Loader2 className="size-4 animate-spin" /> loading...
                </div>
              </CommandLoading>
            )}
            {!isLoading && <CommandEmpty>{emptyText}</CommandEmpty>}
            <CommandGroup heading={groupHeading} onClick={(e) => e.stopPropagation()}>
              {filteredOptions.length === 0 ? (
                <CommandItem disabled>{emptyText}</CommandItem>
              ) : (
                filteredOptions.map((option) => (
                  <CommandItem
                    key={getValue(option)}
                    value={getValue(option)}
                    data-testid={`combobox-item-${getValue(option)}`}
                    onSelect={() => {
                      const val = getValue(option);
                      const checked = !value.includes(val);
                      if (!checked && required && value.length === 1) {
                        return;
                      }
                      const newValues = !checked ? value.filter((v) => v !== val) : [...value, val];
                      onSelect(
                        newValues,
                        newValues.map((v) => options.find((o) => getValue(o) === v) ?? ({} as T)),
                      );
                    }}
                    className="cursor-pointer"
                  >
                    {getLabel(option)}
                    <Check className={cn('ml-auto', value.includes(getValue(option)) ? 'opacity-100' : 'opacity-0')} />
                  </CommandItem>
                ))
              )}
            </CommandGroup>
            {bottomGroup}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export type MultiComboboxFieldProps<T> = Omit<
  MultiComboboxProps<T>,
  'getOptions' | 'onOpenChange' | 'open' | 'bottomGroup' | 'minSearchLength'
>;

export function MultiComboboxField<T>({
  className,
  dataTestId,
  disabled,
  emptyText,
  getLabel,
  getValue,
  groupHeading,
  id,
  onSelect,
  options,
  placeholder,
  required,
  searchPlaceholder,
  value,
  isLoading,
  disableSortByLabel,
}: MultiComboboxFieldProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <MultiCombobox
      className={className}
      dataTestId={dataTestId}
      disabled={disabled}
      emptyText={emptyText}
      getLabel={getLabel}
      getValue={getValue}
      groupHeading={groupHeading}
      id={id}
      onOpenChange={setOpen}
      onSelect={onSelect}
      open={open}
      options={options}
      placeholder={placeholder}
      required={required}
      searchPlaceholder={searchPlaceholder}
      value={value}
      isLoading={isLoading}
      disableSortByLabel={disableSortByLabel}
    />
  );
}

export type AsyncMultiComboboxFieldProps<T> = Omit<
  MultiComboboxProps<T>,
  'onOpenChange' | 'open' | 'bottomGroup' | 'options' | 'isLoading'
>;

export function AsyncMultiComboboxField<T>({
  className,
  dataTestId,
  disabled,
  emptyText,
  getLabel,
  getOptions,
  getValue,
  groupHeading,
  id,
  minSearchLength = 3,
  onSelect,
  placeholder,
  required,
  searchPlaceholder,
  value,
  getOptionsForValue,
  disableSortByLabel = false,
}: AsyncMultiComboboxFieldProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <MultiCombobox
      className={className}
      dataTestId={dataTestId}
      disabled={disabled}
      emptyText={emptyText}
      getLabel={getLabel}
      getOptions={getOptions}
      getValue={getValue}
      groupHeading={groupHeading}
      id={id}
      minSearchLength={minSearchLength}
      onOpenChange={setOpen}
      onSelect={onSelect}
      open={open}
      placeholder={placeholder}
      required={required}
      searchPlaceholder={searchPlaceholder}
      value={value}
      getOptionsForValue={getOptionsForValue}
      disableSortByLabel={disableSortByLabel}
    />
  );
}
