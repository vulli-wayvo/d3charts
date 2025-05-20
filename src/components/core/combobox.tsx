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
import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import useDebounce from './hooks/useDebounce';

export type ComboboxProps<T> = {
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
  onSelect: (value?: string, option?: T) => void;
  open?: boolean;
  options?: readonly T[];
  placeholder?: string;
  required?: boolean;
  searchPlaceholder?: string;
  value?: string | null;
  isLoading?: boolean;
  getOptionForValue?: (value: string) => Promise<T | undefined>;
  helpText?: string;
  disableSortByLabel?: boolean;
};

export function Combobox<T>(props: ComboboxProps<T>) {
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
    placeholder = 'Select an option...',
    required,
    searchPlaceholder = 'Search for an option...',
    value,
    isLoading: isLoadingProp,
    getOptionForValue,
    disableSortByLabel = false,
  } = props;

  const [filter, setFilter] = useState('');
  const [options, setOptions] = useState<readonly T[]>(props.options ?? []);
  const [selectedOption, setSelectedOption] = useState<T | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(isLoadingProp ?? false);
  const [deferredFilter, setDeferredFilter] = useState('');
  const [debouncedSetFilter] = useDebounce(setDeferredFilter);

  useEffect(() => {
    if (isLoadingProp != null) {
      setIsLoading(isLoadingProp);
    }
  }, [isLoadingProp]);

  useEffect(() => {
    debouncedSetFilter(600, filter);
  }, [filter, debouncedSetFilter]);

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
    if (!value) {
      setSelectedOption(undefined);
      return;
    }
    const selectedOption = options.find((o) => getValue(o) === value);
    if (selectedOption) {
      setSelectedOption(selectedOption);
    } else if (options.length === 0) {
      getOptionForValue?.(value).then((option) => {
        if (option) {
          setSelectedOption(option);
        }
      });
    }
  }, [options, value, getValue, getOptionForValue]);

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
          {value ? (selectedOption ? getLabel(selectedOption) : value) : placeholder}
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
                      onSelect(
                        value && getValue(option) === value ? (required ? value : undefined) : getValue(option),
                        value && getValue(option) === value ? (required ? option : undefined) : option,
                      );
                      onOpenChange?.(false);
                    }}
                    className="cursor-pointer"
                  >
                    {getLabel(option)}
                    <Check
                      className={cn('ml-auto', value && value === getValue(option) ? 'opacity-100' : 'opacity-0')}
                    />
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

export type ComboboxFieldProps<T> = Omit<
  ComboboxProps<T>,
  'getOptions' | 'onOpenChange' | 'open' | 'bottomGroup' | 'minSearchLength'
>;

export function ComboboxField<T>({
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
}: ComboboxFieldProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <Combobox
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

export type AsyncComboboxFieldProps<T extends object> = Omit<
  ComboboxProps<T>,
  'onOpenChange' | 'open' | 'bottomGroup' | 'options' | 'isLoading'
>;

export function AsyncComboboxField<T extends object>({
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
  getOptionForValue,
  disableSortByLabel,
}: AsyncComboboxFieldProps<T>) {
  const [open, setOpen] = useState(false);

  return (
    <Combobox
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
      getOptionForValue={getOptionForValue}
      disableSortByLabel={disableSortByLabel}
    />
  );
}
