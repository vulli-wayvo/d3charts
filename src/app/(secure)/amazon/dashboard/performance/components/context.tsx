'use client';

import { createContext, useCallback, useContext, useEffect, useState, useTransition } from 'react';
import type { Filters } from './performance-overview/data';
import { emptyFunction } from '@/lib/core/common/isEmpty';
import { useRouter, useSearchParams } from 'next/navigation';

export const FiltersContext = createContext<Filters>({
  fromDate: new Date(new Date().setDate(new Date().getDate() - 28)).toISOString(),
  toDate: new Date().toISOString(),
});

export const SetFiltersContext = createContext<(filters: Filters) => void>(emptyFunction);

export const useFilters = () => {
  return useContext(FiltersContext);
};

export const useSetFilters = () => {
  return useContext(SetFiltersContext);
};

export const IsFilteringContext = createContext(false);

export const useIsFiltering = () => {
  return useContext(IsFilteringContext);
};

export const FiltersProvider = ({
  children,
  filters: defaultFilters,
}: { children: React.ReactNode; filters: Filters }) => {
  const [filters, setFilters] = useState<Filters>(defaultFilters);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    setFilters(defaultFilters);
  }, [defaultFilters]);

  const handleSetFilters = useCallback(
    (newFilters: Filters) => {
      setFilters(newFilters);
      startTransition(() => {
        const encodedFilters = Buffer.from(JSON.stringify(newFilters)).toString('base64');
        const params = new URLSearchParams(searchParams.toString());
        params.set('filters', encodedFilters);
        router.push(`?${params.toString()}`);
      });
    },
    [router, searchParams],
  );

  return (
    <FiltersContext.Provider value={filters}>
      <SetFiltersContext.Provider value={handleSetFilters}>
        <IsFilteringContext.Provider value={isPending}>{children}</IsFilteringContext.Provider>
      </SetFiltersContext.Provider>
    </FiltersContext.Provider>
  );
};
