'use client';

import { FilterButton } from './filter-button';
import { AppliedFilters } from './applied-filters';
import type { Filters } from '../performance-overview/data';
import { useSetFilters, useFilters } from '../context';
import GlossaryIcon from './glossary';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';

const BASE_PATH = '/amazon/dashboard/performance';

export default function Filter() {
  const filters = useFilters();
  const setFilters = useSetFilters();
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleFiltersChange = (newFilters: Filters) => {
    setFilters(newFilters);
  };

  const handleFilterRemove = (key: keyof Filters) => {
    const newFilters = { ...filters };

    if (key === 'fromDate' || key === 'toDate') {
      // Reset dates to today
      // newFilters[key] = new Date();
    } else {
      // Reset other filters to undefined
      newFilters[key as 'region' | 'state' | 'site'] = undefined;
    }

    handleFiltersChange(newFilters);
  };

  const handleClearAll = () => {
    handleFiltersChange({
      fromDate: new Date(new Date().setDate(new Date().getDate() - 28)).toISOString(),
      toDate: new Date().toISOString(),
    });
  };

  return (
    <div className="flex items-center gap-2">
      {pathname !== BASE_PATH && (
        <Button
          variant="ghost"
          className="bg-sidebar text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
          onClick={() => {
            router.push(`${BASE_PATH}?${searchParams.toString()}`);
          }}
        >
          <ChevronLeft className="h-4 w-4" /> Back
        </Button>
      )}
      <AppliedFilters filters={filters} onFilterRemove={handleFilterRemove} onClearAll={handleClearAll} />
      <FilterButton initialFilters={filters} onFiltersChange={handleFiltersChange} />
      <GlossaryIcon />
    </div>
  );
}
