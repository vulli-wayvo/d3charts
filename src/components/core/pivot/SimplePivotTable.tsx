/* Copyright (c) 2024-present WAYVO Corp. */

import { cn } from '@/lib/utils';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import EmptyState from '../common/EmptyState';
import useAutoSizer from '../hooks/useAutoSizer';
import useWhyDidYouUpdate from '../hooks/useWhyDidYouUpdate';
import { usePivotTotalColumns } from './PivotColumnCollapseTreeContext';
import {
  usePivotColumnsContext,
  usePivotDataContext,
  usePivotDispatcher,
  usePivotHeader,
  usePivotRows,
  usePivotSettingsContext,
  usePivotSettingsSetterContext,
} from './PivotContext';
import type { Sorters } from './PivotData';
import { PivotData } from './PivotData';
import PivotMultiGrid from './PivotMultiGrid';
import { usePivotTotalRows } from './PivotRowCollapseTreeContext';
import { PivotSearchAsyncSourceMap } from './PivotSearchAsyncSource';
import type { CellProps, CellXStyleCallback, Density, PivotItemDataInternal, PivotSetting } from './PivotTypes';
import { DENSITY_PROPS } from './PivotTypes';
import SimplePivotTableBodyCell from './SimplePivotTableBodyCell';
import SimplePivotTableFooterCell from './SimplePivotTableFooterCell';
import SimplePivotTableHeaderCell from './SimplePivotTableHeaderCell';
import usePivotColumnCollapse from './usePivotColumnCollapse';
import usePivotRowCollapse from './usePivotRowCollapse';
import type { AggregatorNames } from './PivotUtils';
import { showError } from '../common/Notification';

const styles = {
  tableContainer: 'h-full w-full flex-1 absolute inset-0',
};

const EMPTY_OBJECT = {};

export type SimplePivotTableProps<Item, ColumnKey extends string> = {
  CellRenderer?: React.ComponentType<CellProps<Item, ColumnKey>>;
  data: ReadonlyArray<Readonly<Item>>;
  disableSort?: boolean;
  emptyStateSubtitle?: string;
  emptyStateTitle?: string;
  getCellStyle?: CellXStyleCallback<ColumnKey, Item>;
  getNumberValue: (item: Readonly<Item>, field: ColumnKey) => number;
  getTextValue: (item: Readonly<Item>, field: ColumnKey) => string;
  grayedOutSummaryCells?: boolean;
  hideBorders?: boolean;
  hideExpandCollapseIcons?: boolean;
  hideFilters?: boolean;
  hideZeroValues?: boolean;
  initialCollapsed: boolean;
  initialColumnCollapsed?: boolean;
  initialRowCollapsed?: boolean;
  onFooterCellClick?: (formattedValue: string | Array<string>, context: Partial<Record<ColumnKey, string>>) => void;
  onValueCellClick?: (formattedValue: string | Array<string>, context: Partial<Record<ColumnKey, string>>) => void;
  removeColumnLines?: boolean;
  removeRowLines?: boolean;
  rowHeight?: (density: Density) => number;
  showColumnTotals?: boolean;
  showRowTotals?: boolean;
  sorters?: Sorters<ColumnKey>;
  getTotalLabel?: (props: {
    aggregatorName: AggregatorNames;
    defaultLabel: string;
    values: Array<ColumnKey>;
    location: 'header' | 'footer';
  }) => string;
};

export function SimplePivotTable<Item, ColumnKey extends string>(props: SimplePivotTableProps<Item, ColumnKey>) {
  useWhyDidYouUpdate('SimplePivotTable', props);
  const {
    CellRenderer,
    data,
    disableSort = false,
    emptyStateSubtitle = 'Use the smart search to fetch the data',
    emptyStateTitle = 'No pivot data available',
    getCellStyle,
    getNumberValue,
    getTextValue,
    grayedOutSummaryCells = false,
    hideBorders = false,
    hideExpandCollapseIcons = false,
    hideFilters = false,
    hideZeroValues = true,
    initialCollapsed = false,
    initialColumnCollapsed = false,
    initialRowCollapsed = false,
    onFooterCellClick,
    onValueCellClick,
    removeColumnLines = false,
    removeRowLines = false,
    rowHeight,
    showColumnTotals = true,
    showRowTotals = true,
    sorters = EMPTY_OBJECT,
    getTotalLabel,
  } = props;
  const columns = usePivotColumnsContext<ColumnKey>();
  const settings = usePivotSettingsContext<ColumnKey>();
  const setSettings = usePivotSettingsSetterContext<ColumnKey>();
  const prevPivotRef = useRef<PivotData<ColumnKey, Item> | null>(null);
  const prevSettingRef = useRef<PivotSetting<ColumnKey>>(settings);
  const dispatch = usePivotDispatcher<ColumnKey, Item>();
  const pivot = usePivotDataContext<ColumnKey, Item>();
  const [filters, setFilters] = useState<Partial<Record<ColumnKey, Array<string>>>>({});
  const { width, height, Container } = useAutoSizer();

  const searchSourceMap = useMemo(() => {
    return new PivotSearchAsyncSourceMap<Item, ColumnKey>(data, getTextValue);
  }, [data, getTextValue]);
  const totalRows = usePivotTotalRows();
  const totalColumns = usePivotTotalColumns();
  const header = usePivotHeader();
  const tableRows = usePivotRows();

  useEffect(() => {
    const { aggregatorName, cols, measure, rows, sort, values } = settings;

    const prevSettings = prevSettingRef.current;
    let _pivot = prevPivotRef.current;
    let pivotChanged = false;
    // do not recompute the pivot if the only change is in the sort
    if (
      !_pivot ||
      aggregatorName !== prevSettings.aggregatorName ||
      cols !== prevSettings.cols ||
      data !== _pivot.config.data ||
      filters !== _pivot.config.filters ||
      getNumberValue !== _pivot.config.getNumberValue ||
      getTextValue !== _pivot.config.getTextValue ||
      hideZeroValues !== _pivot.config.hideZeroValues ||
      measure !== prevSettings.measure ||
      rows !== prevSettings.rows ||
      showColumnTotals !== _pivot.config.showColumnTotals ||
      showRowTotals !== _pivot.config.showRowTotals ||
      sorters !== _pivot.config.sorters ||
      values !== prevSettings.values ||
      getTotalLabel !== _pivot.config.getTotalLabel
    ) {
      _pivot = new PivotData<ColumnKey, Item>({
        aggregatorName,
        cols,
        data,
        filters,
        getNumberValue,
        getTextValue,
        hideZeroValues,
        measure,
        rows,
        showColumnTotals,
        showRowTotals,
        sorters,
        values,
        getTotalLabel,
      });
      if (_pivot.getColKeys().length > 500) {
        showError(
          `This configuration results in ${_pivot.getColKeys().length} columns, which is too many to render in the UI. Reverting to previous settings.`,
        );
        setSettings(prevSettingRef.current);
        return;
      }
      prevPivotRef.current = _pivot;
      pivotChanged = true;
    }
    prevSettingRef.current = settings;

    const sortChanged = _pivot.config.sort !== sort;
    const sorted = _pivot.doSort(sort);
    if (pivotChanged || sorted) {
      dispatch({
        type: 'setPivot',
        pivot: _pivot,
        initialCollapsed,
        initialColumnCollapsed,
        sortChanged,
        initialRowCollapsed,
      });
    }
  }, [
    dispatch,
    data,
    filters,
    getNumberValue,
    getTextValue,
    hideZeroValues,
    setSettings,
    settings,
    showColumnTotals,
    initialRowCollapsed,
    showRowTotals,
    sorters,
    initialCollapsed,
    initialColumnCollapsed,
    getTotalLabel,
  ]);

  const density = settings.density ?? ('default' as Density);

  const hideBodyBottomBorder =
    hideBorders && DENSITY_PROPS[density].rowHeight * (totalRows - header.length - 1) >= height;

  const { isColumnCollapsed, getActualColumnIndex } = usePivotColumnCollapse();

  const { getActualRowIndex, isRowCollapsed } = usePivotRowCollapse();

  const pivotItemData = useMemo(() => {
    const data: PivotItemDataInternal<ColumnKey, Item> | null =
      pivot == null
        ? null
        : {
            dispatch,
            CellRenderer,
            columns,
            density,
            disableSort,
            getActualColumnIndex,
            getActualRowIndex,
            getCellStyle,
            grayedOutSummaryCells,
            header,
            hideBodyBottomBorder,
            hideBorders,
            hideExpandCollapseIcons,
            hideFilters,
            isColumnCollapsed,
            isRowCollapsed,
            onFooterCellClick,
            onValueCellClick,
            pivot,
            removeColumnLines,
            removeRowLines,
            rows: tableRows,
            searchSourceMap,
            setFilters,
          };
    return data;
  }, [
    dispatch,
    CellRenderer,
    columns,
    density,
    disableSort,
    getActualColumnIndex,
    getActualRowIndex,
    getCellStyle,
    grayedOutSummaryCells,
    hideBodyBottomBorder,
    hideBorders,
    hideExpandCollapseIcons,
    hideFilters,
    isColumnCollapsed,
    isRowCollapsed,
    onFooterCellClick,
    onValueCellClick,
    pivot,
    removeColumnLines,
    removeRowLines,
    searchSourceMap,
    header,
    tableRows,
  ]);

  const { measure, rows, values } = pivot?.config ?? {};
  const getColumnWidth = useCallback(
    (index: number) => {
      if (rows == null) {
        return 0;
      }
      let colKey = '';
      if (index < rows.length) {
        colKey = rows[index];
      } else if (index === rows.length && measure != null) {
        colKey = measure;
      } else {
        let w = 0;
        values?.forEach((v) => {
          const col = columns.find((c) => c.key === v);
          if (col) {
            w += col?.width ?? 200;
          }
        });
        return w * DENSITY_PROPS[density].columnWidthPercent;
      }
      const w = columns.find((c) => c.key === colKey)?.width ?? 200;
      return w * DENSITY_PROPS[density].columnWidthPercent;
    },
    [columns, density, measure, rows, values],
  );

  const rowHeightValue = rowHeight?.(density) ?? DENSITY_PROPS[density].rowHeight;

  return (
    <Container className={cn(styles.tableContainer)}>
      {pivot &&
        pivotItemData &&
        width > 0 &&
        height > 0 &&
        (totalRows > 0 ? (
          <PivotMultiGrid
            BodyCell={SimplePivotTableBodyCell}
            // @ts-expect-error data is not typed
            data={pivotItemData}
            fixedColumnCount={pivot.rowKeys[0]?.length ?? 0}
            FooterCell={SimplePivotTableFooterCell}
            footerRows={showColumnTotals ? 1 : 0}
            getColumnWidth={getColumnWidth}
            HeaderCell={SimplePivotTableHeaderCell}
            headerRows={header.length}
            height={height}
            key={`${density}-${rowHeightValue}`}
            rowHeight={rowHeightValue}
            totalColumns={totalColumns}
            totalRows={totalRows}
            width={width}
          />
        ) : (
          <EmptyState title={emptyStateTitle} description={emptyStateSubtitle} icon="pivot" />
        ))}
    </Container>
  );
}
