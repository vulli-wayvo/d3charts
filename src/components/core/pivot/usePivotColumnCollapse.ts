/* Copyright (c) 2024-present WAYVO Corp. */

import { useCallback } from 'react';
import { usePivotStateGetter } from './PivotContext';
import { makeKey } from './PivotUtils';

export default function usePivotColumnCollapse(): {
  getActualColumnIndex: (columnIndex: number) => number;
  isColumnCollapsed: (rowIndex: number, columnIndex: number) => boolean;
} {
  const getState = usePivotStateGetter<string, unknown>();

  const isColumnCollapsed = useCallback(
    (rowIndex: number, columnIndex: number) => {
      const { headerCollapseState } = getState();
      return headerCollapseState[makeKey({ rowIndex, columnIndex })] !== undefined;
    },
    [getState],
  );

  const getActualColumnIndex = useCallback(
    (columnIndex: number) => {
      const { columnTree } = getState();
      return columnTree.actualIndex(columnIndex);
    },
    [getState],
  );

  return {
    getActualColumnIndex,
    isColumnCollapsed,
  };
}
