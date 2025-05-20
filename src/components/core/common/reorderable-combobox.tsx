/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import * as React from 'react';
import { Check, CheckCheck, ChevronsUpDown, GripVertical, X } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { cn } from '@/lib/utils';
import { Button, type buttonVariants } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useEffect } from 'react';
import type { VariantProps } from 'class-variance-authority';

type OptionType = {
  value: string;
  label: string;
};

interface ReorderableComboboxProps {
  options: OptionType[];
  placeholder?: string;
  emptyMessage?: string;
  onChange?: (values: string[]) => void;
  values?: string[];
  onToggle?: (value: string, isSelected: boolean) => void;
  getDisplayLabel?: () => React.ReactNode;
  variant?: VariantProps<typeof buttonVariants>['variant'];
  className?: string;
  id?: string;
}

export function ReorderableComboboxNoPopover({
  options,
  placeholder = 'Select items...',
  emptyMessage = 'No items found.',
  onChange,
  values = [],
  onToggle,
}: Omit<ReorderableComboboxProps, 'variant' | 'getDisplayLabel'>) {
  const [selectedValues, setSelectedValues] = React.useState<string[]>(values);
  const [inputValue, setInputValue] = React.useState('');

  useEffect(() => {
    setSelectedValues(values);
  }, [values]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleSelect = (value: string) => {
    setSelectedValues((current) => {
      const isSelected = !current.includes(value);
      onToggle?.(value, isSelected);
      const newValues = !isSelected ? current.filter((item) => item !== value) : [...current, value];

      onChange?.(newValues);
      return newValues;
    });
  };

  const handleCheckAll = () => {
    setSelectedValues((current) => {
      const newValues = options.map((option) => option.value);
      for (const value of newValues) {
        if (!current.includes(value)) {
          onToggle?.(value, true);
        }
      }
      onChange?.(newValues);
      return newValues;
    });
  };

  const handleUnselectAll = () => {
    setSelectedValues((current) => {
      for (const value of current) {
        onToggle?.(value, false);
      }
      onChange?.([]);
      return [];
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setSelectedValues((items) => {
        const oldIndex = items.indexOf(active.id as string);
        const newIndex = items.indexOf(over.id as string);

        const newValues = arrayMove(items, oldIndex, newIndex);
        onChange?.(newValues);
        return newValues;
      });
    }
  };

  // Filter options based on input value
  const filteredOptions = React.useMemo(() => {
    if (!inputValue) return options;

    return options.filter((option) => option.label.toLowerCase().includes(inputValue.toLowerCase()));
  }, [options, inputValue]);

  // Sort options to show selected items first and in their sorted order
  const sortedOptions = React.useMemo(() => {
    const selected = selectedValues
      .map((value) => options.find((option) => option.value === value))
      .filter(Boolean) as OptionType[];

    const unselected = options.filter((option) => !selectedValues.includes(option.value));

    return [...selected, ...unselected];
  }, [options, selectedValues]);

  return (
    <Command shouldFilter={false} className="flex flex-1 flex-col overflow-hidden">
      <CommandInput placeholder={placeholder} value={inputValue} onValueChange={setInputValue} />
      <div className="flex shrink-0 items-center justify-between border-b px-2 py-1.5">
        <Button variant="ghost" size="sm" className="flex h-8 items-center gap-1 text-xs" onClick={handleCheckAll}>
          <CheckCheck className="h-3.5 w-3.5" />
          Check all
        </Button>
        <Button variant="ghost" size="sm" className="flex h-8 items-center gap-1 text-xs" onClick={handleUnselectAll}>
          <X className="h-3.5 w-3.5" />
          Uncheck all
        </Button>
      </div>
      <CommandList className="flex max-h-[calc(var(--radix-popper-available-height)-95px)] min-w-[var(--radix-popper-anchor-width)] flex-1 flex-col overflow-auto">
        <CommandEmpty>{emptyMessage}</CommandEmpty>
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <CommandGroup>
            <SortableContext items={selectedValues} strategy={verticalListSortingStrategy}>
              {(inputValue ? filteredOptions : sortedOptions).map((option) => {
                const isSelected = selectedValues.includes(option.value);

                return isSelected ? (
                  <SortableCommandItem
                    key={option.value}
                    id={option.value}
                    value={option.value}
                    onSelect={() => handleSelect(option.value)}
                  >
                    <Check className="mr-2 h-4 w-4" />
                    {option.label}
                  </SortableCommandItem>
                ) : (
                  <CommandItem key={option.value} value={option.value} onSelect={() => handleSelect(option.value)}>
                    <Check className="mr-2 h-4 w-4 opacity-0" />
                    {option.label}
                  </CommandItem>
                );
              })}
            </SortableContext>
          </CommandGroup>
        </DndContext>
      </CommandList>
    </Command>
  );
}

export function ReorderableCombobox({
  options,
  placeholder = 'Select items...',
  emptyMessage = 'No items found.',
  onChange,
  values = [],
  onToggle,
  getDisplayLabel,
  variant = 'outline',
  className,
  id,
}: ReorderableComboboxProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          id={id}
          variant={variant}
          role="combobox"
          aria-expanded={open}
          className={cn('justify-between', className)}
        >
          <span className="truncate">
            {values.length > 0
              ? getDisplayLabel
                ? getDisplayLabel()
                : `${values.length} item${values.length > 1 ? 's' : ''} selected`
              : placeholder}
          </span>
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-0" align="start">
        <ReorderableComboboxNoPopover
          options={options}
          placeholder={placeholder}
          emptyMessage={emptyMessage}
          onChange={onChange}
          values={values}
          onToggle={onToggle}
        />
      </PopoverContent>
    </Popover>
  );
}

interface SortableCommandItemProps {
  id: string;
  value: string;
  onSelect: () => void;
  children: React.ReactNode;
}

function SortableCommandItem({ id, value, onSelect, children }: SortableCommandItemProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes}>
      <CommandItem value={value} onSelect={() => onSelect()} className={cn(isDragging && 'bg-accent')}>
        <div className="flex w-full items-center justify-between">
          <div className="flex items-center">{children}</div>
          <div
            role="button"
            className="ml-2 cursor-grab touch-none"
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </CommandItem>
    </div>
  );
}
