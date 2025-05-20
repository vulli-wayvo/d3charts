/* Copyright (c) 2024-present WAYVO Corp. */

import { useCallback } from 'react';
import { usePivotStateGetter } from './PivotContext';
import { makeKey } from './PivotUtils';

export default function usePivotRowCollapse(): {
  getActualRowIndex: (rowIndex: number) => number;
  isRowCollapsed: (rowIndex: number, columnIndex: number) => boolean;
} {
  const getState = usePivotStateGetter<string, unknown>();

  const isRowCollapsed = useCallback(
    (rowIndex: number, columnIndex: number) => {
      const { rowCollapseState } = getState();
      return rowCollapseState[makeKey({ rowIndex, columnIndex })] !== undefined;
    },
    [getState],
  );

  const getActualRowIndex = useCallback(
    (rowIndex: number) => {
      const { rowTree } = getState();
      return rowTree.actualIndex(rowIndex);
    },
    [getState],
  );

  return {
    getActualRowIndex,
    isRowCollapsed,
  };
}
