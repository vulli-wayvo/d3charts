'use client';

import { Calendar, MapPin, Building, Globe } from 'lucide-react';
import type { Filters } from '../performance-overview/data';
import { parseISO } from 'date-fns';

interface AppliedFiltersProps {
  filters: Filters;
  onFilterRemove: (key: keyof Filters) => void;
  onClearAll: () => void;
  className?: string;
}

function AppliedFilter({
  filter,
}: {
  onFilterRemove: (key: keyof Filters) => void;
  filter: {
    key: keyof Filters;
    value: string;
    icon: React.ElementType;
    disableRemove?: boolean;
  };
}) {
  // const [isPending, startTransition] = useTransition();

  return (
    <div key={filter.key} className="flex items-center rounded-full bg-sidebar py-1 text-sm">
      {filter.icon && <filter.icon className="mr-1.5 h-3.5 w-3.5 text-gray-500" />}
      <span>{filter.value}</span>
      {/* {!filter.disableRemove && (
        <Button
          variant="ghost"
          size="sm"
          data-tip="Remove filter"
          onClick={() => {
            startTransition(() => {
              onFilterRemove(filter.key);
            });
          }}
          className={cn(
            'bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            isPending ? 'pointer-events-none opacity-50' : 'hidden group-hover:flex',
          )}
        >
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <X className="h-3.5 w-3.5" />}
        </Button>
      )} */}
    </div>
  );
}

export function AppliedFilters({ filters, onFilterRemove, className }: AppliedFiltersProps) {
  // const [isPending, startTransition] = useTransition();
  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  // Get active filters
  const activeFilters = [];
  // let showClearAll = false;
  if (filters.fromDate) {
    activeFilters.push({
      key: 'fromDate' as const,
      value: `From: ${formatDate(parseISO(filters.fromDate))}`,
      icon: Calendar,
      disableRemove: true,
    });
  }
  if (filters.toDate) {
    activeFilters.push({
      key: 'toDate' as const,
      value: `To: ${formatDate(parseISO(filters.toDate))}`,
      icon: Calendar,
      disableRemove: true,
    });
  }
  if (filters.region) {
    // showClearAll = true;
    activeFilters.push({ key: 'region' as const, value: filters.region, icon: Globe });
  }
  if (filters.state) {
    // showClearAll = true;
    activeFilters.push({ key: 'state' as const, value: filters.state, icon: MapPin });
  }
  if (filters.site) {
    // showClearAll = true;
    activeFilters.push({ key: 'site' as const, value: filters.site, icon: Building });
  }

  if (activeFilters.length === 0) {
    return null;
  }

  return (
    <div className={`group flex items-center space-x-2 overflow-x-auto py-2 ${className}`}>
      <div className="flex flex-wrap gap-2">
        {activeFilters.map((filter) => (
          <AppliedFilter key={filter.key} onFilterRemove={onFilterRemove} filter={filter} />
        ))}
      </div>
      {/* {showClearAll && (
        <Button
          variant="outline"
          size="sm"
          disabled={isPending}
          onClick={() => {
            startTransition(() => {
              onClearAll();
            });
          }}
          className={cn(
            'bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
            isPending ? 'pointer-events-none opacity-50' : 'hidden group-hover:flex',
          )}
        >
          {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : 'Clear all'}
        </Button>
      )} */}
    </div>
  );
}
