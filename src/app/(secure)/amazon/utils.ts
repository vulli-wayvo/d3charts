'use client';

import { useSearchParams } from 'next/navigation';
import type { Filters } from './dashboard/performance/components/performance-overview/data';
import { useMemo } from 'react';
import { splitFilter, type Filters as StoreFiltersType, type SingleFilter } from '@/lib/core/common/ds/types/filter';
import type { ISODateString } from '@/lib/core/common/ds/types/DataSource';

function getDefaultFilters() {
  const now = new Date();
  now.setHours(12, 0, 0, 0);

  // Find the most recent Saturday before or on today
  const lastSaturday = new Date(now);
  lastSaturday.setDate(now.getDate() - ((now.getDay() + 1) % 7));

  // Go back 4 full weeks (28 days) from the last Saturday to get the start Sunday
  const fourWeeksAgoSunday = new Date(lastSaturday);
  fourWeeksAgoSunday.setDate(lastSaturday.getDate() - 27); // 4 weeks = 28 days, so 27 days before Saturday is the Sunday

  return {
    fromDate: fourWeeksAgoSunday.toISOString(),
    toDate: lastSaturday.toISOString(),
  } as Filters;
}

export function useFiltersFromParams(): Filters {
  const params = useSearchParams();
  const filters = params.get('filters');
  return useMemo(() => {
    try {
      return filters ? (JSON.parse(Buffer.from(filters, 'base64').toString('utf-8')) as Filters) : getDefaultFilters();
    } catch {
      return getDefaultFilters();
    }
  }, [filters]);
}

export interface PageProps {
  searchParams: Promise<{ filters: string }>;
}

export interface Base {
  counterDate: ISODateString;
  region: string;
  siteName: string;
  state: string;
}

export function updateStoreFilters<T extends Base>(
  storeFilters: StoreFiltersType<T>,
  filters: Filters,
): StoreFiltersType<T> {
  let filter: StoreFiltersType<T> = storeFilters;
  if (filters.fromDate && filters.toDate) {
    filter = filter.filter((f) => {
      const { attributeCode, operator, value } = splitFilter(f);
      return (
        !(attributeCode === 'counterDate' && operator === 'onorbefore' && value === filters.toDate) &&
        !(attributeCode === 'counterDate' && operator === 'onorafter' && value === filters.fromDate)
      );
    });
    filter.push({
      counterDate: { onorafter: filters.fromDate },
    } as SingleFilter<T>);
    filter.push({
      counterDate: { onorbefore: filters.toDate },
    } as SingleFilter<T>);
  }
  if (filters.state) {
    filter = filter.filter((f) => {
      const { attributeCode, operator, value } = splitFilter(f);
      return !(attributeCode === 'state' && operator === 'is' && value === filters.state);
    });
    filter.push({
      state: { is: filters.state },
    } as SingleFilter<T>);
  }
  if (filters.region) {
    filter = filter.filter((f) => {
      const { attributeCode, operator, value } = splitFilter(f);
      return !(attributeCode === 'region' && operator === 'is' && value === filters.region);
    });
    filter.push({
      region: { is: filters.region },
    } as SingleFilter<T>);
  }
  if (filters.site) {
    filter = filter.filter((f) => {
      const { attributeCode, operator, value } = splitFilter(f);
      return !(attributeCode === 'siteName' && operator === 'is' && value === filters.site);
    });
    filter.push({
      siteName: { is: filters.site },
    } as SingleFilter<T>);
  }
  return filter;
}
