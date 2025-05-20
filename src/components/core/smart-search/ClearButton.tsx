/* Copyright (c) 2023-present Wayvo Corp. */

import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';
import { useSmartSearchDispatcher, useSmartSearchState } from './context';

export function ClearButton<T extends object>() {
  const state = useSmartSearchState<T>();
  const dispatch = useSmartSearchDispatcher<T>();

  return (
    state.filters.length > 0 && (
      <Button
        variant="ghost"
        size="icon"
        data-testid="clear-button"
        onClick={(e) => {
          e.stopPropagation();
          dispatch({ type: 'clearSearch' });
        }}
        data-tip="Clear Filters"
      >
        <X />
      </Button>
    )
  );
}
