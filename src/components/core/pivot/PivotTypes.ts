/* Copyright (c) 2024-present WAYVO Corp. */

import type { List } from 'immutable';
import type { GridChildComponentProps } from 'react-window';
import type { PivotData } from './PivotData';
import type { PivotIntervalTree as IntervalTree } from './PivotIntervalTree';
import type { PivotSearchAsyncSourceMap } from './PivotSearchAsyncSource';
import type { AggregatorNames } from './PivotUtils';
import type { DataType } from '../common/types';

export type alignmentType = 'start' | 'center' | 'end';

export type Filter = {
  key: string;
  value: string;
};

export type PivotColumn<TColumnKey extends string> = {
  alignment?: alignmentType;
  canBeColumn?: boolean;
  canBeMeasure?: boolean;
  canBeRow?: boolean;
  canBeValue?: boolean;
  dataType: DataType;
  group?: string;
  key: TColumnKey;
  label: string;
  tooltip?: string;
  width?: number;
};

export type Density = 'roomy' | 'cozy' | 'compact' | 'default';

export type SortDirection = 'ascending' | 'descending';

export type Sort = { colKeys: Array<string>; direction: SortDirection };

export type PivotSetting<TColumnKey extends string> = {
  rows: Array<TColumnKey>;
  cols: Array<TColumnKey>;
  measure?: TColumnKey;
  values: Array<TColumnKey>;
  aggregatorName: AggregatorNames;
  density?: Density;
  sort?: Sort;
};

export interface CollapsedRange {
  key: string;
  start: number;
  end: number;
  nested: Array<CollapsedRange>;
}

export type SortFn = (a: unknown, b: unknown) => number;

export type CellXStyleCallback<TColumnKey extends string, TItem> = (props: {
  columnIndex: number;
  isScrolling?: boolean;
  rowIndex: number;
  data: ItemData<PivotItemData<TColumnKey, TItem>>;
  type: 'header' | 'body' | 'footer';
  formattedValue?: string | Array<string>;
  numberValue?: number | Array<number>;
}) => string | undefined;
export interface PivotItemData<TColumnKey extends string, TItem> {
  columns: ReadonlyArray<PivotColumn<TColumnKey>>;
  density: Density;
  getActualColumnIndex: (columnIndex: number) => number;
  getActualRowIndex: (rowIndex: number) => number;
  header: ReadonlyArray<ReadonlyArray<string>>;
  pivot: PivotData<TColumnKey, TItem>;
  rows: ReadonlyArray<ReadonlyArray<string | Array<string>>>;
  isRowCollapsed: (rowIndex: number, columnIndex: number) => boolean;
}

export interface PivotItemDataInternal<TColumnKey extends string, TItem> extends PivotItemData<TColumnKey, TItem> {
  CellRenderer?: React.ComponentType<CellProps<TItem, TColumnKey>>;
  disableSort: boolean;
  getCellStyle?: CellXStyleCallback<TColumnKey, TItem>;
  grayedOutSummaryCells: boolean;
  hideBodyBottomBorder: boolean;
  hideBorders: boolean;
  hideExpandCollapseIcons: boolean;
  hideFilters: boolean;
  isColumnCollapsed: (rowIndex: number, columnIndex: number) => boolean;
  isRowCollapsed: (rowIndex: number, columnIndex: number) => boolean;
  onFooterCellClick?: (formattedValue: string | Array<string>, context: Partial<Record<TColumnKey, string>>) => void;
  onValueCellClick?: (formattedValue: string | Array<string>, context: Partial<Record<TColumnKey, string>>) => void;
  removeColumnLines?: boolean;
  removeRowLines?: boolean;
  searchSourceMap: PivotSearchAsyncSourceMap<TItem, TColumnKey>;
  setFilters: React.Dispatch<React.SetStateAction<Partial<Record<TColumnKey, Array<string>>>>>;
  dispatch: DispatchFn<TColumnKey, TItem>;
}

export interface ItemData<T> {
  startColumnIndex: number;
  endColumnIndex: number;
  startRowIndex: number;
  endRowIndex: number;
  data: T;
}

export type GridRenderComponent<T> = (props: GridChildComponentProps<ItemData<T>>) => React.ReactNode;

export type CellProps<TItem, TColumnKey extends string> = Readonly<{
  children: React.ReactNode;
  columnIndex: number;
  context: Partial<Record<TColumnKey, string>>;
  data: ItemData<PivotItemData<TColumnKey, TItem>>;
  density: Density;
  formattedValue: string | Array<string>;
  numberValue?: number | Array<number>;
  isScrolling?: boolean;
  rowIndex: number;
}>;

export const DENSITY_PROPS = {
  roomy: {
    rowHeight: 48,
    headerHeight: 48,
    columnWidthPercent: 1.2,
    label: 'Roomy',
  },
  cozy: {
    rowHeight: 40,
    headerHeight: 40,
    columnWidthPercent: 1,
    label: 'Cozy',
  },
  compact: {
    rowHeight: 30,
    headerHeight: 30,
    columnWidthPercent: 0.75,
    label: 'Compact',
  },
  default: {
    rowHeight: 40,
    headerHeight: 40,
    columnWidthPercent: 0.875,
    label: 'Default',
  },
};

export const ROW_SPAN = '$row-span$';
export const COL_SPAN = '$col-span$';
export const COL_VALUE_SPAN = '$col-value-span$';
export const BOTH_SPAN = '$both-span$';
export const SPANS = [COL_SPAN, BOTH_SPAN, ROW_SPAN];

export type PivotState<TColumnKey extends string, TItem> = Readonly<{
  pivot: PivotData<TColumnKey, TItem> | null;
  rowCollapseState: Record<string, CollapsedRange>;
  rowTree: IntervalTree;
  totalRows: number;
  headerCollapseState: Record<string, CollapsedRange>;
  columnTree: IntervalTree;
  totalColumns: number;
  rows: ReadonlyArray<ReadonlyArray<string | Array<string>>>;
  header: ReadonlyArray<ReadonlyArray<string>>;
  rawData: ReadonlyArray<Readonly<TItem>>;
  draftPowerSearchFilters: List<Filter>;
}>;

export type Action<TColumnKey extends string, TItem> = Readonly<
  | {
      type: 'collapseRow';
      rowIndex: number;
      columnIndex: number;
    }
  | {
      type: 'expandRow';
      rowIndex: number;
      columnIndex: number;
    }
  | {
      type: 'collapseColumn';
      columnIndex: number;
      rowIndex: number;
    }
  | {
      type: 'expandColumn';
      columnIndex: number;
      rowIndex: number;
    }
  | {
      type: 'expandAll';
    }
  | {
      type: 'collapseAll';
    }
  | {
      type: 'setPivot';
      pivot: PivotData<TColumnKey, TItem>;
      initialCollapsed: boolean;
      initialColumnCollapsed: boolean;
      initialRowCollapsed: boolean;
      sortChanged: boolean;
    }
  | {
      type: 'setDraftPowerSearchFilters';
      filters: List<Filter>;
    }
>;

export type DispatchFn<TColumnKey extends string, TItem> = (action: Action<TColumnKey, TItem>) => void;
