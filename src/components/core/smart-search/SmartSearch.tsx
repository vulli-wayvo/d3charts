/* Copyright (c) 2023-present Wayvo Corp. */

import { cn } from '@/lib/utils';
import { ClearButton } from './ClearButton';
import { SearchButton } from './SearchButton';
import { SearchInput } from './SearchInput';
import { SmartSearchColumnsProvider, SmartSearchProvider } from './context';
import type { Column, SavedSearchAction } from './types';
import type { Filters, SingleFilter } from '@/lib/core/common/ds/types/filter';
import type { SavedSearchPayload } from '@/lib/common/ds/types/core/SavedSearch';
import { memo } from 'react';

export type OnSearchCallback<T extends object> = (payload: SavedSearchPayload<T>, action: SavedSearchAction) => void;
export interface Props<T extends object> {
  columns: Column<T>[];
  border?: 'full' | 'bottom' | 'none';
  className?: string;
  filters: Filters<T>;
  headerFilters?: SingleFilter<T>[];
  hideSearchButton?: boolean;
  isBusy?: boolean;
  placeholder?: string;
  readOnly?: boolean;
  roundedCorners?: boolean;
  searchOnBlur?: boolean;
  onSearch: OnSearchCallback<T>;
  savedSearch?: React.ReactNode;
  stickyFilters?: (keyof T)[];
}

function SmartSearch<T extends object>(props: Props<T>) {
  const {
    onSearch,
    columns,
    filters,
    headerFilters,
    searchOnBlur,
    savedSearch,
    placeholder,
    readOnly,
    border,
    className,
    roundedCorners,
    hideSearchButton,
    isBusy,
    stickyFilters,
  } = props;
  return (
    <SmartSearchColumnsProvider columns={columns}>
      <SmartSearchProvider
        filters={filters}
        headerFilters={headerFilters}
        searchOnBlur={searchOnBlur}
        onSearch={onSearch}
        stickyFilters={stickyFilters}
      >
        <div
          data-smart-search={true}
          className={cn('smart-search flex min-h-[40px] w-full gap-2 p-1', className, {
            border: border === 'full',
            'border-b': border === 'bottom',
            'rounded-md': roundedCorners && border === 'full',
          })}
        >
          {savedSearch}
          <SearchInput placeholder={placeholder} readOnly={readOnly} stickyFilters={stickyFilters} />
          {!readOnly && (
            <>
              <ClearButton />
              {!hideSearchButton && <SearchButton isBusy={isBusy} />}
            </>
          )}
        </div>
      </SmartSearchProvider>
    </SmartSearchColumnsProvider>
  );
}

export default memo(SmartSearch) as <T extends object>(props: Props<T>) => React.ReactNode;
