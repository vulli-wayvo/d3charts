/* Copyright (c) 2024-present WAYVO Corp. */

import { useReducer } from 'react';
import {
  INITIAL_STATE,
  collapseColumn,
  collapseRow,
  getUpdatedCollapsedIndices,
  isHeaderEqual,
} from './PivotStateUtils';
import type { Action, DispatchFn, PivotState } from './PivotTypes';
import { makeKey } from './PivotUtils';

function reducer<TColumnKey extends string, TItem>(
  state: PivotState<TColumnKey, TItem>,
  action: Action<TColumnKey, TItem>,
): PivotState<TColumnKey, TItem> {
  switch (action.type) {
    case 'collapseRow': {
      const { rowIndex, columnIndex } = action;
      const newState = { ...state };
      const { rowTree, rowCollapseState, rows } = newState;
      const newRowCollapseState = { ...rowCollapseState };
      collapseRow({
        rowTree,
        rowIndex,
        columnIndex,
        rowCollapseState: newRowCollapseState,
        rows,
      });
      const totalVisible = rowTree.totalVisible();
      newState.totalRows = totalVisible;
      newState.rowCollapseState = newRowCollapseState;
      return newState;
    }
    case 'expandRow': {
      const { rowIndex, columnIndex } = action;
      const newState = { ...state };
      const { rowTree, rowCollapseState } = newState;
      const newRowCollapseState = { ...rowCollapseState };
      const key = makeKey({ rowIndex, columnIndex });
      const range = newRowCollapseState[key];
      rowTree.addRange(range.start, range.end);
      range.nested.forEach((nestedRange) => {
        rowTree.removeRange(nestedRange.start, nestedRange.end);
        newRowCollapseState[nestedRange.key] = nestedRange;
      });
      newState.totalRows = rowTree.totalVisible();
      delete newRowCollapseState[key];
      newState.rowCollapseState = newRowCollapseState;
      return newState;
    }
    case 'collapseColumn': {
      const { rowIndex, columnIndex } = action;
      const newState = { ...state };
      const { columnTree, headerCollapseState, header } = newState;
      const newHeaderCollapseState = { ...headerCollapseState };
      collapseColumn({
        header,
        rowIndex,
        columnIndex,
        columnTree,
        headerCollapseState: newHeaderCollapseState,
      });
      newState.totalColumns = columnTree.totalVisible();
      newState.headerCollapseState = newHeaderCollapseState;
      return newState;
    }
    case 'expandColumn': {
      const { rowIndex, columnIndex } = action;
      const newState = { ...state };
      const { columnTree, headerCollapseState } = newState;
      const newHeaderCollapseState = { ...headerCollapseState };
      const key = makeKey({ rowIndex, columnIndex });
      const range = newHeaderCollapseState[key];
      columnTree.addRange(range.start, range.end);
      range.nested.forEach((r) => {
        columnTree.removeRange(r.start, r.end);
        newHeaderCollapseState[r.key] = r;
      });
      newState.totalColumns = columnTree.totalVisible();
      delete newHeaderCollapseState[key];
      newState.headerCollapseState = newHeaderCollapseState;
      return newState;
    }
    case 'expandAll': {
      const newState = { ...state };
      const { rowTree, columnTree } = newState;

      rowTree.showAll();
      newState.totalRows = rowTree.totalVisible();
      newState.rowCollapseState = {};

      columnTree.showAll();
      newState.totalColumns = columnTree.totalVisible();
      newState.headerCollapseState = {};

      return newState;
    }
    case 'collapseAll': {
      const newState = { ...state };
      const { pivot, columnTree, header, headerCollapseState, rowCollapseState, rowTree, rows } = newState;
      if (pivot == null) {
        return state;
      }
      const newHeaderCollapseState = { ...headerCollapseState };
      const newRowCollapseState = { ...rowCollapseState };
      let indices = pivot.getIndicesToCollapseAllRows();
      indices.forEach(([r, c]) => {
        collapseRow({
          rowTree,
          rowIndex: r,
          columnIndex: c,
          rowCollapseState: newRowCollapseState,
          rows,
        });
      });
      indices = pivot.getIndicesToCollapseAllColumns();
      indices.forEach(([r, c]) => {
        collapseColumn({
          header,
          rowIndex: r,
          columnIndex: c,
          columnTree,
          headerCollapseState: newHeaderCollapseState,
        });
      });
      newState.totalRows = rowTree.totalVisible();
      newState.rowCollapseState = newRowCollapseState;
      newState.totalColumns = columnTree.totalVisible();
      newState.headerCollapseState = newHeaderCollapseState;

      return newState;
    }
    case 'setPivot': {
      const { pivot, initialCollapsed, initialColumnCollapsed, sortChanged, initialRowCollapsed } = action;
      const { pivot: oldPivot, header, columnTree, rowTree, rowCollapseState, rows } = state;
      const newState = { ...state };
      const hdr = pivot.getHeader();
      if (!isHeaderEqual(hdr, header)) {
        const total = hdr[0]?.length ?? 0;
        columnTree.reset(total);
        newState.header = hdr;
        const newHeaderCollapseState = {};
        if (initialCollapsed || initialColumnCollapsed) {
          const indices = pivot.getIndicesToCollapseAllColumns();
          indices.forEach(([r, c]) => {
            collapseColumn({
              header: hdr,
              rowIndex: r,
              columnIndex: c,
              columnTree,
              headerCollapseState: newHeaderCollapseState,
            });
          });
        }
        newState.totalColumns = columnTree.totalVisible();
        newState.headerCollapseState = newHeaderCollapseState;
      }

      const _tableRows = pivot.getTableData() ?? [];
      newState.rows = _tableRows;

      let indices: Array<[number, number]> = [];
      if (sortChanged && oldPivot === pivot) {
        // if only sort has changed, we need to collapse the rows that were previously collapsed
        indices = getUpdatedCollapsedIndices({
          oldRowCollapseState: rowCollapseState,
          oldRows: rows,
          newRows: _tableRows,
          pivot,
        });
      } else if (initialCollapsed || initialRowCollapsed) {
        indices = pivot.getIndicesToCollapseAllRows();
      }
      const newRowCollapseState = {};
      rowTree.reset(_tableRows.length);
      indices.forEach(([row, col]) => {
        collapseRow({
          rowTree,
          rowIndex: row,
          columnIndex: col,
          rowCollapseState: newRowCollapseState,
          rows: _tableRows,
        });
      });
      newState.totalRows = rowTree.totalVisible();
      newState.rowCollapseState = newRowCollapseState;
      newState.pivot = pivot;
      return newState;
    }
    case 'setDraftPowerSearchFilters': {
      const { filters } = action;
      const newState = { ...state };
      newState.draftPowerSearchFilters = filters;
      return newState;
    }
  }
}

export default function usePivotReducer<TColumnKey extends string, TItem>(): [
  PivotState<TColumnKey, TItem>,
  DispatchFn<TColumnKey, TItem>,
] {
  return useReducer(reducer, INITIAL_STATE<TColumnKey, TItem>());
}
