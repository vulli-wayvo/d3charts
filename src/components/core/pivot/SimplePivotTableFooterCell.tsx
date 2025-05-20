/* Copyright (c) 2024-present WAYVO Corp. */

import { cn } from '@/lib/utils';
import React, { type CSSProperties, memo, type MouseEvent } from 'react';
import type { ItemData, PivotItemDataInternal } from './PivotTypes';
import { COL_SPAN, COL_VALUE_SPAN, SPANS } from './PivotTypes';
import { makePivotItemData, totalLabel } from './PivotUtils';
import { alignmentStyles, fontStyles, paddingStyles, SimplePivotTableCell } from './SimplePivotTableCell';

const styles = {
  wrapper: 'flex overflow-hidden h-full box-border w-full',
  outer: 'overflow-hidden text-ellipsis whitespace-nowrap flex items-center box-border w-full',
  inner: 'w-full overflow-hidden text-ellipsis whitespace-nowrap box-border',
  borderRight: 'border-r',
  overlay: 'bg-hover-overlay',
};

function SimplePivotTableFooterCell<ColumnKey extends string, Item>({
  columnIndex,
  data,
  isScrolling,
  rowIndex,
  style,
}: {
  columnIndex: number;
  data: ItemData<PivotItemDataInternal<ColumnKey, Item>>;
  isScrolling?: boolean;
  rowIndex: number;
  style: CSSProperties;
}) {
  const {
    columns,
    density,
    getActualColumnIndex,
    getCellStyle,
    grayedOutSummaryCells,
    header,
    hideBorders,
    onFooterCellClick,
    pivot,
    removeColumnLines,
    removeRowLines,
  } = data.data;

  if (!pivot) {
    return null;
  }
  const actualColumnIndex = getActualColumnIndex(columnIndex + data.startColumnIndex);
  const colKeys = pivot.getColKeys();
  const colKey = colKeys[actualColumnIndex - data.startColumnIndex];
  let head = header[header.length - 1][actualColumnIndex];
  if (head === COL_VALUE_SPAN) {
    head = header[header.length - 2][actualColumnIndex];
  }
  const summary = data.startColumnIndex > 0 && SPANS.includes(head);
  let value: string | Array<string> = '';
  let vals: Array<number> | undefined;
  if (columnIndex === data.endColumnIndex - data.startColumnIndex && data.startColumnIndex > 0) {
    const aggregator = pivot.getAggregator([], []);
    vals = aggregator.values();
    value = vals.map((val) => aggregator.format(val));
  } else if (!colKey || data.startColumnIndex === 0) {
    if (columnIndex === 0) {
      value = totalLabel(pivot.config.aggregatorName);
      if (pivot.config.getTotalLabel) {
        value = pivot.config.getTotalLabel({
          aggregatorName: pivot.config.aggregatorName,
          defaultLabel: value,
          values: pivot.config.values,
          location: 'footer',
        });
      }
    } else {
      value = COL_SPAN;
    }
  } else {
    const aggregator = pivot.getAggregator([], colKey);
    vals = aggregator.values();
    value = vals.map((val) => aggregator.format(val));
  }
  let label: React.ReactNode = typeof value === 'string' ? value : value?.length === 1 ? value[0] : '';
  if (SPANS.includes(label as string)) {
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
      <div className={cn(styles.wrapper, fontStyles[density], grayedOutSummaryCells && summary && styles.overlay)}>
        {cols.map((c, idx) => {
          return (
            <div
              key={c.key}
              className={cn(
                styles.outer,
                idx !== cols.length - 1 ? styles.borderRight : null,
                grayedOutSummaryCells && idx % 2 !== 0 && styles.overlay,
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
    const colKey = data.startColumnIndex > 0 ? pivot.config.values[0] : pivot.config.rows[actualColumnIndex];
    const col = columns.find((c) => c.key === colKey);
    if (col == null) {
      throw new Error(`Column not found ${colKey}`);
    }
    label = (
      <div className={cn(styles.wrapper, fontStyles[density])}>
        <div className={cn(styles.outer, grayedOutSummaryCells && summary && styles.overlay)}>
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
  const cell = <div className="h-full w-full font-medium text-muted-foreground">{label}</div>;

  const onClick =
    data.startColumnIndex !== 0 && !!onFooterCellClick && label !== ''
      ? (e: MouseEvent<HTMLDivElement>) => {
          e.stopPropagation();
          const row = pivot.getCellData(-1, actualColumnIndex - data.startColumnIndex);
          onFooterCellClick?.(value, row);
        }
      : undefined;

  return (
    <SimplePivotTableCell
      columnIndex={columnIndex}
      endColumnIndex={data.endColumnIndex}
      endRowIndex={data.endRowIndex}
      hideBorders={hideBorders}
      removeColumnLines={removeColumnLines}
      removeRowLines={removeRowLines}
      rowIndex={rowIndex}
      startColumnIndex={data.startColumnIndex}
      style={style}
      type="footer"
      value={value}
      className={getCellStyle?.({
        data: makePivotItemData(data),
        rowIndex,
        columnIndex,
        isScrolling,
        type: 'footer',
        formattedValue: value,
        numberValue: vals?.length === 1 ? vals[0] : vals,
      })}
      onClick={onClick}
    >
      {cell}
    </SimplePivotTableCell>
  );
}

export default memo(SimplePivotTableFooterCell);
