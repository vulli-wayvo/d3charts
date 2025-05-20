/* Copyright (c) 2024-present WAYVO Corp. */
/* eslint-disable @typescript-eslint/no-explicit-any */

import type { RefObject } from 'react';
import type { Path } from '../mutX/ImmutableTypes';
import { EMPTY_ARRAY, emptyFunction } from '@/lib/core/common/isEmpty';
import type { Column, SavedSearchAction } from './types';
import type { Combiner, Filters, SingleFilter } from '@/lib/core/common/ds/types/filter';
import type { SavedSearch, SavedSearchPayload } from '@/lib/common/ds/types/core/SavedSearch';

export type EditSection = 'field' | 'operator' | 'value' | 'combiner';
export interface SmartSearchState<T extends object> {
  filters: Filters<T>;
  headerFilters?: SingleFilter<T>[];
  editPath: Path;
  showFilters: boolean;
  activeView?: SavedSearch<T>;
  searchOnBlur: boolean;
  onSearch: RefObject<(payload: SavedSearchPayload<T>, action: SavedSearchAction) => void>;
  editSection?: EditSection;
  stickyFilters: (keyof T)[];
}

export function INITIAL_STATE<T extends object>(): SmartSearchState<T> {
  return {
    filters: EMPTY_ARRAY,
    editPath: EMPTY_ARRAY,
    showFilters: true,
    activeView: undefined,
    searchOnBlur: false,
    onSearch: { current: emptyFunction },
    stickyFilters: EMPTY_ARRAY,
  };
}

export type Action<T extends object> = Readonly<
  | {
      type: 'clearSearch';
    }
  | {
      type: 'setFilters';
      filters: Filters<T>;
    }
  | {
      type: 'setActiveView';
      activeView?: SavedSearch<T>;
    }
  | {
      type: 'setHeaderFilters';
      headerFilters?: SingleFilter<T>[];
    }
  | {
      type: 'onSearchInputFocus';
    }
  | {
      type: 'removeFilter';
      path: Path;
    }
  | {
      type: 'removeNestedFilter';
      path: Path;
    }
  | {
      type: 'editPath';
      path: Path;
      editSection?: EditSection;
    }
  | {
      type: 'setMatchCase';
      path: Path;
      index: number;
      ignoreCase: boolean;
      column: Column<T, any>;
    }
  | {
      type: 'setColumn';
      column: Column<T, any>;
      path: Path;
      index: number;
    }
  | {
      type: 'newCombiner';
      path: Path;
      combiner: Combiner;
    }
  | {
      type: 'setOperator';
      path: Path;
      index: number;
      operator: string;
      value: unknown;
      column: Column<T, any>;
    }
  | {
      type: 'setValue';
      path: Path;
      index: number;
      operator: string;
      value: unknown;
      ignoreCase?: boolean;
      column: Column<T, any>;
      done?: boolean;
    }
  | {
      type: 'setCombiner';
      path: Path;
      combiner: Combiner;
    }
  | {
      type: 'onClickOutside';
    }
  | {
      type: 'config';
      searchOnBlur?: boolean;
      onSearch: RefObject<(payload: SavedSearchPayload<T>, action: SavedSearchAction) => void>;
      stickyFilters?: (keyof T)[];
    }
  | {
      type: 'addNestedFilter';
      path: Path;
    }
  | {
      type: 'doSearch';
      reason: SavedSearchAction;
    }
  | {
      type: 'setShowFilters';
      showFilters: boolean;
    }
>;

export type DispatchFn<T extends object> = (action: Action<T>) => void;

export const COMBINER_OPTIONS: { label: string; value: Combiner; hint: string }[] = [
  { label: 'Any of', value: 'anyof', hint: 'Matches Any Condition (OR)' },
  { label: 'All of', value: 'allof', hint: 'Matches All Conditions (AND)' },
  { label: 'None of', value: 'noneof', hint: 'Matches None of These Conditions (NOT)' },
];
