/* Copyright (c) 2023-present Wayvo Corp. */

import { cn } from '@/lib/utils';
import { useRef } from 'react';
import { isSamePath } from '../mutX/ImmutableTypes';
import { getIn } from '../mutX/ImmutableUtils';
import { EMPTY_ARRAY } from '@/lib/core/common/isEmpty';
import Entry from './Entry';
import EntryEditor from './EntryEditor';
import { isComplete, useSmartSearchDispatcher, useSmartSearchState } from './context';

export interface Props<T extends object> {
  readOnly?: boolean;
  placeholder?: string;
  stickyFilters?: (keyof T)[];
}

export function SearchInput<T extends object>(props: Props<T>) {
  const { readOnly, placeholder, stickyFilters } = props;
  const searchInputRef = useRef<HTMLInputElement>(null);
  const state = useSmartSearchState<T>();
  const dispatch = useSmartSearchDispatcher<T>();
  function isEditingIncomplete() {
    if (!state.editPath.length) return false;
    return !isComplete(getIn(state.filters, state.editPath, undefined));
  }

  return !state.activeView || state.showFilters || props.readOnly ? (
    <div
      role="button"
      tabIndex={0}
      className={cn(
        'search-input relative flex max-w-full flex-1 flex-wrap items-center gap-1',
        props.readOnly ? 'cursor-default' : 'cursor-text',
      )}
      data-testid="search-input-container"
      onClick={(e) => {
        e.stopPropagation();
        searchInputRef.current?.focus();
      }}
    >
      {state.filters.map((filter, index) => {
        return !readOnly && isSamePath([index], state.editPath) ? (
          <EntryEditor
            stickyFilters={stickyFilters}
            // biome-ignore lint/suspicious/noArrayIndexKey: index is ok here
            key={index}
            path={EMPTY_ARRAY}
            index={index}
            filter={filter}
            editSection={state.editSection}
          />
        ) : (
          <Entry
            // biome-ignore lint/suspicious/noArrayIndexKey: index is ok here
            key={index}
            readOnly={readOnly}
            path={EMPTY_ARRAY}
            index={index}
            filter={filter}
            stickyFilters={stickyFilters}
          />
        );
      })}
      {!isEditingIncomplete() &&
        (!readOnly ? (
          <>
            <input
              data-testid="search-input"
              type="text"
              ref={searchInputRef}
              className="w-2 border-none bg-transparent p-0 focus:border-none focus:shadow-none focus:ring-0"
              onFocus={() => {
                dispatch({
                  type: 'onSearchInputFocus',
                });
              }}
            />
            <span className={cn('select-none text-secondary-foreground text-sm')}>{placeholder ?? 'Search...'}</span>
          </>
        ) : (
          !state.filters.length && (
            <span className={cn('select-none text-muted-foreground text-sm')}>{placeholder}</span>
          )
        ))}
    </div>
  ) : (
    <div className="flex-1" />
  );
}
