/* Copyright (c) 2024-present WAYVO Corp. */

import { cn } from '@/lib/utils';
import React, { type CSSProperties, memo, useCallback } from 'react';
import useWhyDidYouUpdate from '../hooks/useWhyDidYouUpdate';
import ExpandCollapseIcon from './ExpandCollapseIcon';
import type { ItemData, PivotItemDataInternal } from './PivotTypes';
import { BOTH_SPAN, COL_SPAN, COL_VALUE_SPAN, ROW_SPAN, SPANS } from './PivotTypes';
import { makePivotItemData } from './PivotUtils';
import { SimplePivotTableCell, alignmentStyles, fontStyles, paddingStyles } from './SimplePivotTableCell';

const styles = {
  wrapper: 'flex overflow-hidden h-full box-border w-full',
  outer: 'overflow-hidden text-ellipsis whitespace-nowrap flex items-center box-border w-full',
  inner: 'w-full overflow-hidden text-ellipsis whitespace-nowrap box-border',
  borderRight: 'border-r border-r-border',
  flexGrow: 'flex-grow',
  overlay: 'bg-hover-overlay',
  summary: 'font-medium text-muted-foreground',
};

function SimplePivotTableBodyCell<ColumnKey extends string, Item>(props: {
  columnIndex: number;
  data: ItemData<PivotItemDataInternal<ColumnKey, Item>>;
  isScrolling?: boolean;
  rowIndex: number;
  style: CSSProperties;
}) {
  const { columnIndex, data, isScrolling, rowIndex, style } = props;
  useWhyDidYouUpdate(`SimplePivotTableBodyCell-${rowIndex}-${columnIndex + data.startColumnIndex}`, props);
  const {
    CellRenderer,
    columns,
    density,
    dispatch,
    getActualColumnIndex,
    getActualRowIndex,
    getCellStyle,
    grayedOutSummaryCells,
    header,
    hideBodyBottomBorder,
    hideBorders,
    hideExpandCollapseIcons,
    isRowCollapsed,
    onValueCellClick,
    pivot,
    removeColumnLines,
    removeRowLines,
  } = data.data;
  const actualRowIndex = getActualRowIndex(rowIndex);
  const actualColumnIndex = getActualColumnIndex(columnIndex + data.startColumnIndex);

  const handleExpandCollapse = useCallback(
    (isExpanded: boolean) =>
      isExpanded
        ? dispatch({
            type: 'expandRow',
            rowIndex: actualRowIndex,
            columnIndex,
          })
        : dispatch({
            type: 'collapseRow',
            rowIndex: actualRowIndex,
            columnIndex,
          }),
    [dispatch, actualRowIndex, columnIndex],
  );
  if (!pivot) {
    return null;
  }

  const row = data.data.rows[actualRowIndex];
  if (!row) {
    return null;
  }

  let vals: Array<number> | undefined;
  if (data.startColumnIndex > 0 && (getCellStyle || CellRenderer)) {
    const colIdx = actualColumnIndex - data.startColumnIndex;
    const rowKey = pivot.rowKeys[actualRowIndex];
    const colKey: Array<string> = colIdx === pivot.colKeys.length ? [] : pivot.colKeys[colIdx];
    const aggr = pivot.getAggregator(rowKey, colKey);
    vals = aggr.values();
  }

  let head = header[header.length - 1][actualColumnIndex];
  if (head === COL_VALUE_SPAN) {
    head = header[header.length - 2][actualColumnIndex];
  }
  const columnSummary = data.startColumnIndex > 0 && SPANS.includes(head);
  const rowSummary = data.startColumnIndex > 0 && SPANS.includes(row[data.startColumnIndex - 1] as string);

  let value = row[actualColumnIndex];
  if (Array.isArray(value) && value.length === 1) {
    value = value[0];
  }
  const nextRowValue = data.data.rows[actualRowIndex + 1]?.[actualColumnIndex];
  let label: React.ReactNode = typeof value === 'string' ? value : '';
  if (typeof label === 'string' && SPANS.includes(label)) {
    label = '';
  } else if (Array.isArray(value) && value.length > 1) {
    const cols = pivot.config.values.map((col) => {
      const c = columns.find((c) => c.key === col);
      if (c == null) {
        throw new Error(`Column not found ${col}`);
      }
      return c;
    });
    const totalWidth = cols.map((v) => v?.width ?? 200).reduce((a, b) => a + b, 0);
    label = (
      <div className={cn(styles.wrapper, 'flex')}>
        {cols.map((c, idx) => {
          return (
            <div
              key={c.key}
              className={cn(
                styles.outer,
                idx !== cols.length - 1 ? styles.borderRight : null,
                grayedOutSummaryCells && idx % 2 !== 0,
              )}
              style={{
                width: `${Math.floor(((c.width ?? 200) / totalWidth) * 100)}%`,
              }}
            >
              <span
                className={cn(
                  styles.inner,
                  paddingStyles[density],
                  c.alignment == null && data.startColumnIndex > 0 && alignmentStyles.end,
                  c.alignment === 'center' && alignmentStyles.center,
                  c.alignment === 'end' && alignmentStyles.end,
                  c.alignment === 'start' && alignmentStyles.start,
                )}
              >
                {value[idx]}
              </span>
            </div>
          );
        })}
      </div>
    );
  } else {
    const colKey =
      data.startColumnIndex > 0
        ? pivot.config.values[0]
        : pivot.config.measure != null && actualColumnIndex === pivot.config.rows.length
          ? pivot.config.measure
          : pivot.config.rows[actualColumnIndex];
    const col = columns.find((c) => c.key === colKey);
    if (col == null) {
      throw new Error(`Column not found ${colKey}`);
    }
    label = (
      <div className={cn(styles.wrapper)}>
        <div className={cn(styles.outer)}>
          <span
            className={cn(
              styles.inner,
              paddingStyles[density],
              col.alignment == null && data.startColumnIndex > 0 && alignmentStyles.end,
              col.alignment === 'center' && alignmentStyles.center,
              col.alignment === 'end' && alignmentStyles.end,
              col.alignment === 'start' && alignmentStyles.start,
            )}
          >
            {label}
          </span>
        </div>
      </div>
    );
  }

  const showExpandCollapseIcon =
    data.startColumnIndex === 0 &&
    columnIndex < data.endColumnIndex - (pivot.config.measure != null ? 1 : 0) &&
    value !== ROW_SPAN &&
    value !== COL_SPAN &&
    value !== BOTH_SPAN &&
    nextRowValue === ROW_SPAN &&
    !hideExpandCollapseIcons;

  const onClick =
    data.startColumnIndex !== 0 && !!onValueCellClick && label !== ''
      ? (e: React.MouseEvent<HTMLDivElement>) => {
          e.stopPropagation();
          const row = pivot.getCellData(actualRowIndex, actualColumnIndex - data.startColumnIndex);
          onValueCellClick?.(value, row);
        }
      : undefined;

  let className: string | undefined;
  if (getCellStyle) {
    const _data = makePivotItemData(data);
    className = getCellStyle?.({
      data: _data,
      rowIndex,
      columnIndex,
      isScrolling,
      type: 'body',
      formattedValue: value,
      numberValue: vals?.length === 1 ? vals[0] : vals,
    });
  }

  const cell = (
    <div
      className={cn(
        fontStyles[density],
        styles.flexGrow,
        'h-full',
        'overflow-hidden',
        (columnSummary || rowSummary) && styles.summary,
        className,
      )}
    >
      {label}
    </div>
  );

  return (
    <SimplePivotTableCell
      columnIndex={columnIndex}
      endColumnIndex={data.endColumnIndex}
      endRowIndex={data.endRowIndex}
      hideBodyBottomBorder={hideBodyBottomBorder}
      hideBorders={hideBorders}
      removeColumnLines={removeColumnLines}
      removeRowLines={removeRowLines}
      rowIndex={rowIndex}
      startColumnIndex={data.startColumnIndex}
      style={style}
      className={cn(className, grayedOutSummaryCells && (columnSummary || rowSummary) && styles.overlay)}
      type="body"
      value={value}
      onClick={onClick}
      dataTestId={`pivot-cell-${columnSummary || rowSummary ? 's-' : ''}${columnSummary ? 'c-' : ''}${rowSummary ? 'r-' : ''}${rowIndex}-${columnIndex + data.startColumnIndex}`}
    >
      {showExpandCollapseIcon ? (
        <ExpandCollapseIcon
          dataTestId={`ec-${rowIndex}-${columnIndex}`}
          isExpanded={!isRowCollapsed(actualRowIndex, columnIndex)}
          onClick={handleExpandCollapse}
        />
      ) : null}
      {CellRenderer ? (
        <CellRenderer
          density={density}
          formattedValue={value}
          numberValue={vals?.length === 1 ? vals[0] : vals}
          context={pivot.getCellData(actualRowIndex, actualColumnIndex - data.startColumnIndex)}
          columnIndex={columnIndex}
          rowIndex={rowIndex}
          data={makePivotItemData(data)}
        >
          {cell}
        </CellRenderer>
      ) : (
        cell
      )}
    </SimplePivotTableCell>
  );
}

export default memo(SimplePivotTableBodyCell);
