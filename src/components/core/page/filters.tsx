/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import useSavedViews from '@/components/core/hooks/useSavedViews';
import { useStoreFilters } from '@/components/core/hooks/useStoreHooks';
import useWhyDidYouUpdate from '@/components/core/hooks/useWhyDidYouUpdate';
import SavedSearchComponent from '@/components/core/smart-search/SavedSearch';
import SmartSearch, { type OnSearchCallback } from '@/components/core/smart-search/SmartSearch';
import type { Filters, StringKeyof } from '@/lib/core/common/ds/types/filter';
import type { Store } from '@/lib/core/common/types/Store';
import type { Table } from '@tanstack/react-table';
import { useCallback, useMemo } from 'react';
import type { PivotSetting } from '../pivot/PivotTypes';
import type { Column, SavedSearchAction } from '../smart-search/types';
import type { SavedSearch } from '@/lib/common/ds/types/core/SavedSearch';

export function PivotSavedSearchComponent<T extends object>({
  settings,
  pageId,
  itemId,
  onDefaultView,
}: {
  settings: PivotSetting<StringKeyof<T>>;
  pageId: string;
  itemId: string;
  onDefaultView: (row: SavedSearch<T>) => void;
}) {
  const { isLoading, savedSearches, createSavedSearch, updateSavedSearch, deleteSavedSearch } = useSavedViews<T>(
    pageId,
    itemId,
    onDefaultView,
  );

  return (
    <SavedSearchComponent
      isLoading={isLoading}
      savedSearches={savedSearches}
      onDeleteView={async (id) => {
        return await deleteSavedSearch(id);
      }}
      onUpdateView={async (view) => {
        const newView = {
          ...view,
          payload: { ...view.payload, custom: { settings } },
        };
        return await updateSavedSearch(newView);
      }}
      onCreateView={async (view) => {
        const newView = { ...view, payload: { ...view.payload, custom: { settings } } };
        return await createSavedSearch(newView);
      }}
    />
  );
}

export function PivotFilters<T extends object>({
  store,
  settings,
  columns,
  pageId,
  itemId,
  border,
  roundedCorners,
  disableSavedSearches,
  onSearch,
}: {
  store: Store<T>;
  settings: PivotSetting<StringKeyof<T>>;
  columns: Column<T>[];
  pageId: string;
  itemId: string;
  border?: 'full' | 'bottom' | 'none';
  roundedCorners?: boolean;
  disableSavedSearches?: boolean;
  onSearch: (props: {
    action: SavedSearchAction;
    filters?: Filters<T>;
    settings?: PivotSetting<StringKeyof<T>>;
  }) => Promise<void>;
}) {
  const [filters, setFilters] = useStoreFilters(store);
  useWhyDidYouUpdate('Filters', { store, filters, setFilters });

  const onSearchCallback: OnSearchCallback<T> = useCallback(
    ({ custom, filters }, action) => {
      // if filters are not saved as part of the view, no need to re-query the store
      if (filters) {
        setFilters(filters);
      }
      onSearch({ filters, settings: custom?.settings, action });
    },
    [onSearch, setFilters],
  );

  const savedSearch = useMemo(() => {
    return disableSavedSearches ? undefined : (
      <PivotSavedSearchComponent
        settings={settings}
        pageId={pageId}
        itemId={itemId}
        onDefaultView={(view) => {
          onSearchCallback(view.payload, 'default-saved-search');
        }}
      />
    );
  }, [disableSavedSearches, itemId, onSearchCallback, pageId, settings]);

  return (
    <SmartSearch
      border={border}
      roundedCorners={roundedCorners}
      columns={columns}
      filters={filters}
      onSearch={onSearchCallback}
      searchOnBlur={false}
      savedSearch={savedSearch}
    />
  );
}

export function TableSavedSearchComponent<T extends object>({
  pageId,
  itemId,
  onDefaultView,
  table,
}: {
  pageId: string;
  itemId: string;
  onDefaultView: (row: SavedSearch<T>) => void;
  table?: Table<T>;
}) {
  const { savedSearches, createSavedSearch, updateSavedSearch, deleteSavedSearch, isLoading } = useSavedViews<T>(
    pageId,
    itemId,
    onDefaultView,
  );

  return (
    <SavedSearchComponent
      isLoading={isLoading}
      savedSearches={savedSearches}
      onDeleteView={async (id) => {
        return await deleteSavedSearch(id);
      }}
      onUpdateView={async (view) => {
        const newView = {
          ...view,
        };
        if (table) {
          newView.payload = {
            ...view.payload,
            custom: {
              columnOrder: table.getState().columnOrder,
              columnVisibility: table.getState().columnVisibility,
              columnSizing: table.getState().columnSizing,
            },
          };
        }
        return await updateSavedSearch(newView);
      }}
      onCreateView={async (view) => {
        const newView = {
          ...view,
        };
        if (table) {
          newView.payload = {
            ...view.payload,
            custom: {
              columnOrder: table.getState().columnOrder,
              columnVisibility: table.getState().columnVisibility,
              columnSizing: table.getState().columnSizing,
            },
          };
        }
        return await createSavedSearch(newView);
      }}
    />
  );
}

export default function TableFilters<T extends object>({
  store,
  table,
  columns,
  pageId,
  itemId,
  border,
  roundedCorners,
  disableSavedSearches,
  stickyFilters,
  searchOnBlur,
}: {
  store: Store<T>;
  table?: Table<T>;
  columns: Column<T>[];
  pageId: string;
  itemId: string;
  border?: 'full' | 'bottom' | 'none';
  roundedCorners?: boolean;
  disableSavedSearches?: boolean;
  stickyFilters?: (keyof T)[];
  searchOnBlur?: boolean;
}) {
  const [filters, setFilters] = useStoreFilters(store);
  useWhyDidYouUpdate('Filters', { store, filters, setFilters });

  const onSearch: OnSearchCallback<T> = useCallback(
    ({ custom, filters }, action) => {
      // if filters are not saved as part of the view, no need to re-query the store
      if (filters) {
        setFilters(filters);
      }
      if (custom?.columnOrder) {
        table?.setColumnOrder(custom.columnOrder);
      }
      if (custom?.columnVisibility) {
        table?.setColumnVisibility(custom.columnVisibility);
      }
      if (custom?.columnSizing) {
        table?.setColumnSizing(custom.columnSizing);
      } else {
        table?.resetColumnSizing();
      }
      // if filters are not saved as part of the view, no need to re-query the store
      if (filters) {
        store?.executeQuery({ query: { filter: [] }, force: action === 'search-click' });
      }
    },
    [setFilters, store, table],
  );

  const savedSearch = useMemo(() => {
    return disableSavedSearches ? undefined : (
      <TableSavedSearchComponent<T>
        table={table}
        pageId={pageId}
        itemId={itemId}
        onDefaultView={(view) => {
          onSearch(view.payload, 'default-saved-search');
        }}
      />
    );
  }, [disableSavedSearches, itemId, onSearch, pageId, table]);

  return (
    <SmartSearch
      stickyFilters={stickyFilters}
      border={border}
      roundedCorners={roundedCorners}
      columns={columns}
      filters={filters}
      onSearch={onSearch}
      searchOnBlur={searchOnBlur}
      savedSearch={savedSearch}
    />
  );
}
