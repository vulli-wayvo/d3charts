/* Copyright (c) 2024-present WAYVO Corp. */

import { List } from 'immutable';
import type { PivotData } from './PivotData';
import { PivotIntervalTree as IntervalTree } from './PivotIntervalTree';
import type { CollapsedRange, PivotState } from './PivotTypes';
import { BOTH_SPAN, COL_SPAN, ROW_SPAN } from './PivotTypes';
import { getCollapsedIndices, makeKey, parseKey } from './PivotUtils';

export const INITIAL_STATE = <TColumnKey extends string, TItem>(): PivotState<TColumnKey, TItem> => ({
  pivot: null,
  rowCollapseState: {},
  rowTree: new IntervalTree(0),
  totalRows: 0,
  headerCollapseState: {},
  columnTree: new IntervalTree(0),
  totalColumns: 0,
  rows: [],
  header: [],
  rawData: [],
  draftPowerSearchFilters: List(),
});

export function isHeaderEqual(
  a: ReadonlyArray<ReadonlyArray<string>>,
  b: ReadonlyArray<ReadonlyArray<string>>,
): boolean {
  return (
    a.length === b.length &&
    a.every(
      (rowA, index) =>
        rowA.length === b[index].length && rowA.every((cellA, cellIndex) => cellA === b[index][cellIndex]),
    )
  );
}

export function collapseColumn({
  columnTree,
  rowIndex,
  columnIndex,
  header,
  headerCollapseState,
}: {
  header: ReadonlyArray<ReadonlyArray<string>>;
  rowIndex: number;
  columnIndex: number;
  columnTree: IntervalTree;
  headerCollapseState: Record<string, CollapsedRange>;
}) {
  const startIndex = columnIndex + 1;
  let endIndex = startIndex;
  for (let i = startIndex; i < header[rowIndex].length; i++) {
    const r = header[rowIndex][i];
    if (r === COL_SPAN) {
      endIndex = i;
    } else {
      break;
    }
  }
  columnTree.removeRange(startIndex, endIndex);
  const nested: Array<CollapsedRange> = [];
  Object.keys(headerCollapseState).forEach((key) => {
    const [row, col] = parseKey(key);
    if (row >= rowIndex && col >= startIndex && col <= endIndex) {
      nested.push(headerCollapseState[key]);
      delete headerCollapseState[key];
    }
  });
  const key = makeKey({ rowIndex, columnIndex });
  headerCollapseState[key] = {
    key,
    start: startIndex,
    end: endIndex,
    nested,
  };
}

export function collapseRow({
  rowTree,
  rowIndex,
  columnIndex,
  rowCollapseState,
  rows,
}: {
  rowIndex: number;
  columnIndex: number;
  rowTree: IntervalTree;
  rowCollapseState: Record<string, CollapsedRange>;
  rows: ReadonlyArray<ReadonlyArray<string | Array<string>>>;
}) {
  let startIndex = rowIndex + 1;
  let endIndex = startIndex;
  for (let i = startIndex; i < rows.length; i++) {
    const row = rows[i];
    if (row[columnIndex] === ROW_SPAN) {
      // skip the measure columns from being collapsed
      if (row[columnIndex + 1] === BOTH_SPAN) {
        startIndex = i + 1;
        continue;
      }
      endIndex = i;
    } else {
      break;
    }
  }
  rowTree.removeRange(startIndex, endIndex);
  const nested: Array<CollapsedRange> = [];
  Object.keys(rowCollapseState).forEach((key) => {
    const [row, col] = parseKey(key);
    if (col >= columnIndex && row >= startIndex && row <= endIndex) {
      nested.push(rowCollapseState[key]);
      delete rowCollapseState[key];
    }
  });
  const key = makeKey({ rowIndex, columnIndex });
  rowCollapseState[key] = {
    key,
    start: startIndex,
    end: endIndex,
    nested,
  };
}

export function getUpdatedCollapsedIndices<TColumnKey extends string, TItem>({
  pivot,
  oldRowCollapseState,
  oldRows,
  newRows,
}: {
  oldRowCollapseState: Record<string, CollapsedRange>;
  oldRows: ReadonlyArray<ReadonlyArray<string | Array<string>>>;
  newRows: ReadonlyArray<ReadonlyArray<string | Array<string>>>;
  pivot: PivotData<TColumnKey, TItem>;
}): Array<[number, number]> {
  let indices: Array<[number, number]> = [];
  if (Object.keys(oldRowCollapseState).length > 0) {
    // get the collapsed indices from the previous pivot
    const collapsedIndices = getCollapsedIndices(oldRowCollapseState);
    // populate the row keys for the above collapsed indices
    const collapsedRows: Record<string, number> = {};
    for (let i = 0; i < collapsedIndices.length; i++) {
      const [rowIdx, colIdx] = collapsedIndices[i];
      const row = oldRows[rowIdx].slice(0, pivot.config.rows.length + (pivot.config.measure != null ? 1 : 0));
      for (let j = 0; j < row.length; j++) {
        let val = row[j];
        if (val === ROW_SPAN) {
          let k = rowIdx;
          while (val === ROW_SPAN) {
            k--;
            val = oldRows[k][j];
          }
          row[j] = val;
        }
      }
      collapsedRows[row.join('.')] = colIdx;
    }
    // find the new row indices that need to be collapsed based on the old row keys
    for (let i = 0; i < newRows.length; i++) {
      const row = newRows[i].slice(0, pivot.config.rows.length + (pivot.config.measure != null ? 1 : 0));
      for (let j = 0; j < row.length; j++) {
        let val = row[j];
        if (val === ROW_SPAN) {
          let k = i;
          while (val === ROW_SPAN) {
            k--;
            val = newRows[k][j];
          }
          row[j] = val;
        }
      }
      const key = row.join('.');
      const col = collapsedRows[key];
      if (col != null) {
        indices.push([i, col]);
      }
    }
    // sort the indices in descending order to collapse the rows from bottom to top
    indices = indices.sort((a, b) => b[0] - a[0]);
  }
  return indices;
}
