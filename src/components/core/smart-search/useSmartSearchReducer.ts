/* Copyright (c) 2024-present WAYVO Corp. */

import { useReducer } from 'react';
import { getIn, removeIn, setIn } from '../mutX/ImmutableUtils';
import { EMPTY_ARRAY, EMPTY_OBJECT, isEmpty, keys } from '@/lib/core/common/isEmpty';
import { isComplete } from './context';
import { getDefaultOperator, getDefaultValue, hasEditor, isMultiOperator } from './operators';
import type { Action, DispatchFn, SmartSearchState } from './SmartSearchTypes';
import { INITIAL_STATE } from './SmartSearchTypes';

function reducer<T extends object>(state: SmartSearchState<T>, action: Action<T>): SmartSearchState<T> {
  switch (action.type) {
    case 'config': {
      const newState = { ...state };
      newState.onSearch = action.onSearch;
      newState.searchOnBlur = action.searchOnBlur ?? false;
      newState.stickyFilters = action.stickyFilters ?? EMPTY_ARRAY;
      return newState;
    }
    case 'clearSearch': {
      const newState = { ...state };
      newState.editPath = EMPTY_ARRAY;
      const stickyFilters = newState.stickyFilters;
      if (stickyFilters.length) {
        newState.filters = newState.filters.filter((f) => stickyFilters.includes(keys(f)[0]));
      } else {
        newState.filters = EMPTY_ARRAY;
      }
      newState.activeView = undefined;
      setTimeout(() => {
        newState.onSearch.current({ filters: newState.filters }, 'clear-filters');
      }, 0);
      return newState;
    }
    case 'setFilters': {
      const newState = { ...state };
      newState.filters = action.filters;
      return newState;
    }
    case 'setHeaderFilters': {
      const newState = { ...state };
      newState.headerFilters = action.headerFilters;
      return newState;
    }
    case 'setActiveView': {
      const newState = { ...state };
      const { activeView } = action;
      newState.activeView = activeView;
      newState.filters = activeView?.payload?.filters ?? EMPTY_ARRAY;
      newState.editPath = EMPTY_ARRAY;
      setTimeout(() => {
        newState.onSearch.current(
          { filters: newState.filters, custom: activeView?.payload.custom },
          'saved-search-activated',
        );
      }, 0);
      return newState;
    }
    case 'onSearchInputFocus': {
      const newState = { ...state };
      newState.editPath = [state.filters.length];
      newState.filters = [...state.filters, EMPTY_OBJECT];
      return newState;
    }
    case 'removeFilter': {
      const newState = { ...state };
      const { path } = action;
      if (!isComplete(getIn(newState.filters, newState.editPath, undefined))) {
        newState.filters = removeIn(newState.filters, newState.editPath);
      }
      newState.editPath = EMPTY_ARRAY;
      newState.filters = removeIn(newState.filters, path);

      let p = [...path];
      p.pop();
      while (p.length > 1) {
        if (getIn(newState.filters, p, EMPTY_ARRAY).length === 0) {
          p = [...p];
          p.pop();
          newState.filters = removeIn(newState.filters, p);
          p.pop();
        } else {
          break;
        }
      }
      if (state.searchOnBlur) {
        setTimeout(() => {
          state.onSearch.current({ filters: newState.filters }, 'search-blur');
        }, 0);
      }
      return newState;
    }
    case 'removeNestedFilter': {
      const newState = { ...state };
      const { path } = action;
      newState.editPath = EMPTY_ARRAY;
      let p = [...path];
      p.pop();
      newState.filters = removeIn(newState.filters, p);
      p.pop();
      while (p.length > 1) {
        if (getIn(newState.filters, p, EMPTY_ARRAY).length === 0) {
          p = [...p];
          p.pop();
          newState.filters = removeIn(newState.filters, p);
          p.pop();
        } else {
          break;
        }
      }
      if (state.searchOnBlur) {
        setTimeout(() => {
          state.onSearch.current({ filters: newState.filters }, 'search-blur');
        }, 0);
      }
      return newState;
    }
    case 'editPath': {
      const newState = { ...state };
      const { path, editSection } = action;
      if (!isComplete(getIn(newState.filters, newState.editPath, undefined))) {
        newState.filters = removeIn(newState.filters, newState.editPath);
      }
      newState.editPath = [...path];
      newState.editSection = editSection;
      return newState;
    }
    case 'setMatchCase': {
      const newState = { ...state };
      const { ignoreCase, column, path, index } = action;
      const val = ignoreCase ? true : undefined;
      newState.filters = setIn(newState.filters, [...path, index, column.key, 'ignoreCase'], val);
      return newState;
    }
    case 'setColumn': {
      const newState = { ...state };
      const { path, index, column } = action;
      const op = getDefaultOperator(column);
      const val = getDefaultValue(column.type);

      newState.filters = setIn(newState.filters, [...path, index], { [column.key]: { [op]: val } });
      newState.editSection = undefined;
      return newState;
    }
    case 'setOperator': {
      const newState = { ...state };
      const { path, index, operator, value, column } = action;

      let val = value;
      const ed = hasEditor(operator);
      if (!ed && column) {
        val = getDefaultValue(column.type);
      }
      if (isMultiOperator(operator)) {
        if (!Array.isArray(val)) {
          if (isEmpty(val)) {
            val = EMPTY_ARRAY;
          } else {
            val = [val];
          }
        }
        if (operator === 'bn' && Array.isArray(val) && val.length > 2) {
          val = val.slice(0, 2);
        }
      } else if (Array.isArray(val)) {
        if (val.length) {
          val = val[0];
        } else if (column) {
          val = getDefaultValue(column.type);
        } else {
          val = undefined;
        }
      }
      newState.filters = setIn(newState.filters, [...path, index], { [column.key]: { [operator]: val } });
      newState.editSection = undefined;
      if (!ed) {
        if (path.length > 1) {
          // nested
          newState.editPath = path;
        } else {
          newState.editPath = EMPTY_ARRAY;
          if (newState.searchOnBlur) {
            setTimeout(() => {
              newState.onSearch.current({ filters: newState.filters }, 'search-blur');
            }, 0);
          }
        }
      }
      return newState;
    }
    case 'setValue': {
      const newState = { ...state };
      const { path, index, operator, value, ignoreCase, column, done } = action;

      newState.filters = setIn(newState.filters, [...path, index], {
        [column.key]: { [operator]: value, ignoreCase: ignoreCase ? true : undefined },
      });
      newState.editSection = undefined;
      if (done) {
        if (path.length > 1) {
          // nested
          newState.editPath = path;
        } else {
          newState.editPath = EMPTY_ARRAY;
          if (newState.searchOnBlur) {
            setTimeout(() => {
              newState.onSearch.current({ filters: newState.filters }, 'search-blur');
            }, 0);
          }
        }
      }
      return newState;
    }
    case 'newCombiner': {
      const newState = { ...state };
      const { path, combiner } = action;
      newState.filters = setIn(newState.filters, path, { [combiner]: [EMPTY_OBJECT] });
      newState.editPath = [...path, combiner, 0];
      return newState;
    }
    case 'setCombiner': {
      const newState = { ...state };
      const { path, combiner } = action;
      const p = [...path];
      const filters = getIn(state.filters, p, EMPTY_ARRAY);
      p.pop();
      newState.filters = setIn(newState.filters, p, { [combiner]: filters });
      newState.editPath = [...p, combiner];
      return newState;
    }
    case 'onClickOutside': {
      const newState = { ...state };

      if (!isComplete(getIn(newState.filters, newState.editPath, undefined))) {
        newState.filters = removeIn(newState.filters, newState.editPath);
      }
      newState.editPath = EMPTY_ARRAY;

      if (newState.searchOnBlur) {
        setTimeout(() => {
          newState.onSearch.current({ filters: newState.filters }, 'search-blur');
        }, 0);
      }

      return newState;
    }
    case 'addNestedFilter': {
      const newState = { ...state };
      const { path } = action;

      newState.editPath = [...path, getIn(state.filters, path, EMPTY_ARRAY).length];
      newState.filters = setIn(newState.filters, path, [...getIn(state.filters, path, EMPTY_ARRAY), EMPTY_OBJECT]);

      return newState;
    }
    case 'doSearch': {
      const { reason } = action;
      let newState = state;
      if (state.editPath.length) {
        newState = { ...state };
        if (!isComplete(getIn(newState.filters, newState.editPath, undefined))) {
          newState.filters = removeIn(newState.filters, newState.editPath);
        }
        newState.editPath = EMPTY_ARRAY;
      }
      setTimeout(() => {
        newState.onSearch.current({ filters: newState.filters }, reason);
      }, 0);
      return newState;
    }
    case 'setShowFilters': {
      const newState = { ...state };
      newState.showFilters = action.showFilters;
      return newState;
    }
    default: {
      return state;
    }
  }
}

export default function useSmartSearchReducer<T extends object>(): [SmartSearchState<T>, DispatchFn<T>] {
  return useReducer(reducer, INITIAL_STATE<T>());
}
