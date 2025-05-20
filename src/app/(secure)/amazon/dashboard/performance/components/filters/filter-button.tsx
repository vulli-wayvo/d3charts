'use client';

import { useState, useRef } from 'react';
import { Filter, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { FilterPopup } from './filter-popup';
import { cn } from '@/lib/utils';
import type { Filters } from '../performance-overview/data';
import { useIsFiltering } from '../context';

interface FilterButtonProps {
  initialFilters?: Partial<Filters>;
  onFiltersChange?: (filters: Filters) => void;
  className?: string;
}

export function FilterButton({ initialFilters, onFiltersChange, className }: FilterButtonProps) {
  // No longer maintaining internal filter state - using initialFilters directly
  const [open, setOpen] = useState(false);
  const isFiltering = useIsFiltering();
  const triggerRef = useRef<HTMLButtonElement>(null);

  const activeFilterCount = [
    initialFilters?.fromDate,
    initialFilters?.toDate,
    initialFilters?.region,
    initialFilters?.state,
    initialFilters?.site,
  ].filter(Boolean).length;

  const handleFiltersChange = (newFilters: Filters) => {
    onFiltersChange?.(newFilters);
    setOpen(false);
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          ref={triggerRef}
          variant="ghost"
          size="icon"
          className={cn(
            'relative bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            className,
          )}
        >
          {isFiltering ? <Loader2 className="h-4 w-4 animate-spin" /> : <Filter className="h-4 w-4" />}
          {activeFilterCount > 0 && (
            <span className="-top-2 -right-2 absolute flex h-5 w-5 items-center justify-center rounded-full bg-sidebar font-medium text-[10px] text-primary-foreground">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[600px]">
        <FilterPopup
          filters={initialFilters as Filters}
          onApply={(newFilters) => {
            setOpen(false);
            handleFiltersChange(newFilters);
          }}
          onCancel={handleCancel}
        />
      </PopoverContent>
    </Popover>
  );
}
