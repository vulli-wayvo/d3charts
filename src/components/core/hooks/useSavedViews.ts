import type { SavedSearch } from '@/lib/common/ds/types/core/SavedSearch';
import { useStore } from '@/lib/core/client/store';
import type { NewRow } from '@/lib/core/common/ds/types/filter';
import { useCallback, useEffect } from 'react';
import { useClientSession } from '@/components/core/session-context';
import { useLatest } from './useLatest';
import { useIsStoreLoading, useRows } from './useStoreHooks';
import { useSmartSearchDispatcher } from '../smart-search/context';

export default function useSavedViews<T extends object>(
  pageId: string,
  itemId: string,
  onDefaultView: (row: SavedSearch<T>) => void,
) {
  const dispatch = useSmartSearchDispatcher();
  const store = useStore<SavedSearch<T>>({
    datasourceId: 'SavedSearch',
    page: 'default',
    alias: 'SavedSearch',
    limit: 2000,
  });
  const { userName } = useClientSession();
  const latestOnDefaultView = useLatest(onDefaultView);
  const rows = useRows(store);
  const isLoading = useIsStoreLoading(store);

  useEffect(() => {
    if (!store) {
      return;
    }
    async function fetchSavedSearches() {
      await store.executeQuery({
        query: {
          data: {
            pageId,
            itemId,
          },
        },
      });
      const row = store.dbList().find((row) => row.isDefault && row.owner === userName);
      if (row) {
        dispatch({ type: 'setActiveView', activeView: row });
        latestOnDefaultView.current(row);
        // latestOnSearch.current(row.payload, 'default-saved-search');
        // dispatch({ type: 'setActiveView', activeView: row });
      }
    }
    fetchSavedSearches();
  }, [itemId, pageId, store, latestOnDefaultView, userName, dispatch]);

  const createSavedSearch = useCallback(
    async (item: NewRow<SavedSearch<T>>) => {
      item.itemId = itemId;
      item.pageId = pageId;
      await store.createNew({ partialRecord: item, status: 'I', addOnTop: true });
      await store.save();
      return store.currentRow() as SavedSearch<T>;
    },
    [itemId, pageId, store],
  );

  const updateSavedSearch = useCallback(
    async (item: SavedSearch<T>) => {
      store.updateRow(item.id, item);
      await store.save();
      return store.currentRow() as SavedSearch<T>;
    },
    [store],
  );

  const deleteSavedSearch = useCallback(
    async (id: string) => {
      store.deleteRow(id);
      await store.save();
      return store.currentRow() as SavedSearch<T> | undefined;
    },
    [store],
  );

  return {
    savedSearches: rows as SavedSearch<T>[],
    createSavedSearch,
    updateSavedSearch,
    deleteSavedSearch,
    isLoading,
  };
}
