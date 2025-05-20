/* Copyright (c) 2024-present WAYVO Corp. */

import { entries } from '@/lib/core/common/isEmpty';
import { BOTH_SPAN, COL_SPAN, COL_VALUE_SPAN, ROW_SPAN, type Sort, type SortFn, SPANS } from './PivotTypes';
import type { Aggregator, AggregatorNames } from './PivotUtils';
import { aggregators, compareSpans, getSort, totalLabel } from './PivotUtils';

export type Sorters<TColumnKey extends string> = Partial<Record<TColumnKey, SortFn>>;

type Props<TColumnKey extends string, TItem> = {
  data: ReadonlyArray<Readonly<TItem>>;
  aggregatorName: AggregatorNames;
  cols: Array<TColumnKey>;
  rows: Array<TColumnKey>;
  measure?: TColumnKey;
  values: Array<TColumnKey>;
  sorters: Sorters<TColumnKey>;
  getTextValue: (item: Readonly<TItem>, attr: TColumnKey) => string;
  getNumberValue: (item: Readonly<TItem>, attr: TColumnKey) => number;
  showRowTotals: boolean;
  showColumnTotals: boolean;
  filters?: Partial<Record<TColumnKey, string[]>>;
  hideZeroValues: boolean;
  sort?: Sort;
  getTotalLabel?: (props: {
    aggregatorName: AggregatorNames;
    defaultLabel: string;
    values: Array<TColumnKey>;
    location: 'header' | 'footer';
  }) => string;
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function isEqual(a: any, b: any): boolean {
  return a === b || (SPANS.includes(a) && SPANS.includes(b));
}

/*
 * This class is inspired from PivotTable.js
 * https://github.com/nicolaskruchten/pivottable
 * It takes in the data, and returns a tree of aggregated data for the given
 * config of rows/cols.
 */
class PivotData<TColumnKey extends string, TItem> {
  config: Props<TColumnKey, TItem>;
  rowKeys: Array<Array<string>>;
  colKeys: Array<Array<string>>;
  rowTotals: Record<string, Aggregator<Readonly<TItem>>>;
  colTotals: Record<string, Aggregator<Readonly<TItem>>>;
  allTotal: Aggregator<Readonly<TItem>>;
  sorted: boolean;
  tree: Record<string, Record<string, Aggregator<Readonly<TItem>>>>;
  aggregator: () => Aggregator<Readonly<TItem>>;

  constructor(inputProps: Props<TColumnKey, TItem>) {
    this.config = { ...inputProps };
    if (this.config.values == null) {
      throw new Error('Missing values in pivot settings!');
    }
    this.aggregator = aggregators[this.config.aggregatorName]({
      attrs: this.config.values,
      getNumberValue: this.config.getNumberValue,
      getTextValue: this.config.getTextValue,
    });
    this.tree = {};
    this.rowKeys = [];
    this.colKeys = [];
    this.rowTotals = {};
    this.colTotals = {};
    this.allTotal = this.aggregator();
    this.sorted = false;
    this.init(inputProps);
  }

  init(inputProps: Props<TColumnKey, TItem>): void {
    if (this.config.rows.length === 0) {
      throw new Error('You must choose at least one field for pivot rows!');
    }
    let data = this.config.data;
    const filters = inputProps.filters;
    if (filters) {
      const filterKVs: Array<[TColumnKey, string[]]> = [];
      for (const [key, value] of entries(filters)) {
        if (value && value.length > 0) {
          filterKVs.push([key as TColumnKey, value]);
        }
      }
      if (filterKVs.length) {
        data = data.filter((item) => {
          for (let i = 0; i < filterKVs.length; ++i) {
            const [key, value] = filterKVs[i];
            let found = false;
            for (let j = 0; j < value.length; ++j) {
              // @ts-expect-error key is valid
              if (item[key] === value[j]) {
                found = true;
              }
            }
            if (!found) {
              return false;
            }
          }
          return true;
        });
      }
    }

    // iterate through input, accumulating data for cells
    forEachRecord(data, this.processRecord);
  }

  doSort = (sort?: Sort): boolean => {
    const sortChanged = this.sortKeys(sort);
    if (sortChanged) {
      this.removeHeaderTotalsWithSingleColumn();
      this.removeRowTotalsWithSingleRow();
    }
    return sortChanged;
  };

  // removes the header totals with a single column, since they are not
  // useful and just add noise to the table
  removeHeaderTotalsWithSingleColumn() {
    if (this.colKeys.length === 0) {
      return; // nothing to do here, we have no columns at all.
    }
    const removalIndices = [];
    const keyCounts = this.colKeys[0].map(() => 0); // Track the number of rows in the group for row segments
    for (let i = this.colKeys.length - 1; i >= 0; i--) {
      const row = this.colKeys[i];
      const idx = row.indexOf(ROW_SPAN);
      if (idx !== -1) {
        if (keyCounts[idx] === 1) {
          removalIndices.push(i);
          keyCounts[idx] = 0;
        } else {
          for (let j = idx; j < row.length; j++) {
            keyCounts[j] = 0;
          }
          if (idx === 1) {
            // the zeroth index will never be a $col-span$ so we need to reset it
            // if the first index is a $col-span$
            keyCounts[0] = 0;
          }
        }
      } else {
        for (let j = 0; j < row.length; j++) {
          keyCounts[j] += 1;
        }
      }
    }

    // remove from the end to avoid index shifting
    removalIndices.forEach((index) => {
      this.colKeys.splice(index, 1);
    });
  }

  // removes the row totals with a single row
  removeRowTotalsWithSingleRow() {
    if (this.rowKeys.length === 0) {
      return; // nothing to do here, we have no columns at all.
    }
    const removalIndices = [];
    const keyCounts = this.rowKeys[0].map(() => 0); // Track the number of rows in the group for row segments
    for (let i = this.rowKeys.length - 1; i >= 0; i--) {
      const row = this.rowKeys[i];
      const idx = row.indexOf(COL_SPAN);
      if (idx !== -1) {
        if (keyCounts[idx] === 1) {
          removalIndices.push(i);
          keyCounts[idx] = 0;
        } else {
          for (let j = idx; j < row.length; j++) {
            keyCounts[j] = 0;
          }
          if (idx === 1) {
            // the zeroth index will never be a $col-span$ so we need to reset it
            // if the first index is a $col-span$
            keyCounts[0] = 0;
          }
        }
      } else {
        for (let j = 0; j < row.length; j++) {
          keyCounts[j] += 1;
        }
      }
    }

    // remove from the end to avoid index shifting
    removalIndices.forEach((index) => {
      this.rowKeys.splice(index, 1);
    });
  }

  // returns the array of row ranges that can be collapsed
  getIndicesToCollapseAllRows(): Array<[number, number]> {
    const removalIndices: Array<[number, number]> = [];
    for (let i = this.rowKeys.length - 1; i >= 0; i--) {
      const row = this.rowKeys[i];
      const idx = row.indexOf(COL_SPAN);
      // do not collapse the last field in the rows
      // when measure is configured the last row field
      // should not be collapsible and this.rowKeys.length
      // will be greater than this.config.rows.length
      if (idx !== -1 && idx < this.config.rows.length) {
        removalIndices.push([i, idx - 1]);
      }
    }
    return removalIndices;
  }

  // returns the array of column ranges that can be collapsed
  getIndicesToCollapseAllColumns(): Array<[number, number]> {
    const removalIndices: Array<[number, number]> = [];
    const rows = this.config.rows.length + (this.config.measure != null ? 1 : 0);
    for (let i = this.colKeys.length - 1; i >= 0; i--) {
      const row = this.colKeys[i];
      const idx = row.indexOf(ROW_SPAN);
      if (idx !== -1) {
        removalIndices.push([idx - 1, i + rows]);
      }
    }
    return removalIndices;
  }

  arrSort(attrs: Array<TColumnKey>, sort?: Sort): (a: Array<string>, b: Array<string>) => number {
    let a: TColumnKey;

    const sortersArr: Array<SortFn> = [];
    for (a of Array.from(attrs)) {
      sortersArr.push(getSort(this.config.sorters, a));
    }

    const getAggregator = this.getAggregator;
    const measure = this.config.measure;

    return (a: Array<string>, b: Array<string>) => {
      if (sort != null) {
        const { colKeys, direction } = sort;
        const directionValue = direction === 'ascending' ? 1 : -1;
        const len = a.length;
        for (let i = 0; i <= len; i++) {
          const result = compareSpans(a[i], b[i]);
          if (typeof result === 'number') {
            return result;
          }
          if (result) {
            continue;
          }

          const arrayA = a.slice(0, i + 1);
          const arrayB = b.slice(0, i + 1);
          const aa = getAggregator(arrayA, colKeys);
          const ba = getAggregator(arrayB, colKeys);
          const aaValue = aa.values()[0];
          const baValue = ba.values()[0];
          if (aaValue === baValue) {
            if (a[i] === b[i]) {
              continue;
            }
            return a[i].localeCompare(b[i]);
          }
          return (aaValue - baValue) * directionValue;
        }

        if (measure != null) {
          const measureA = a[len - 1];
          const measureB = b[len - 1];
          const result = compareSpans(measureA, measureB);
          if (typeof result === 'number') {
            return result;
          }
          const aa = getAggregator(a, colKeys);
          const ba = getAggregator(b, colKeys);
          const aaValue = aa.values()[0];
          const baValue = ba.values()[0];
          if (aaValue !== baValue) {
            return (aaValue - baValue) * directionValue;
          }
        }
      }

      for (let i = 0; i < sortersArr.length; i++) {
        const sorter = sortersArr[i];
        const result = compareSpans(a[i], b[i]);
        if (typeof result === 'number') {
          return result;
        }
        if (result) {
          continue;
        }
        const comparison = sorter(a[i], b[i]);
        if (comparison !== 0) {
          return comparison;
        }
      }
      return 0;
    };
  }

  sortKeys(sort?: Sort): boolean {
    if (!this.sorted || this.config.sort !== sort) {
      this.sorted = true;
      this.config.sort = sort;
      this.rowKeys.sort(
        this.arrSort(this.config.measure != null ? [...this.config.rows, this.config.measure] : this.config.rows, sort),
      );
      this.colKeys.sort(this.arrSort(this.config.cols));
      return true;
    }
    return false;
  }

  getColKeys(): Array<Array<string>> {
    return this.colKeys;
  }

  getRowKeys(): Array<Array<string>> {
    return this.rowKeys;
  }

  processRecord = (record: Readonly<TItem>): void => {
    // this code is called in a tight loop
    const colKey: Array<string> = [];
    const rowKey: Array<string> = [];
    const measure = this.config.measure;

    const { getTextValue } = this.config;
    const colsLen = this.config.cols.length;
    for (let i = 0; i < colsLen; i++) {
      const x = this.config.cols[i];
      colKey.push(getTextValue(record, x));
    }
    const rowsLen = this.config.rows.length;
    for (let i = 0; i < rowsLen; i++) {
      const x = this.config.rows[i];
      rowKey.push(getTextValue(record, x));
    }
    let measureValue: string | undefined = undefined;
    if (measure != null) {
      measureValue = getTextValue(record, measure) || 'none';
      rowKey.push(measureValue);
    }
    const flatRowKey = rowKey.join(String.fromCharCode(0));
    const flatColKey = colKey.join(String.fromCharCode(0));

    this.allTotal.push(record);

    if (rowKey.length !== 0) {
      if (!this.rowTotals[flatRowKey]) {
        this.rowKeys.push(rowKey);
        this.rowTotals[flatRowKey] = this.aggregator();
        for (let i = 0; i < rowsLen - 1; i++) {
          const parentKeyArray = rowKey.slice(0, i + 1);
          let parentKey = parentKeyArray.join(String.fromCharCode(0));
          if (!this.rowTotals[parentKey]) {
            const totalRowKey = rowKey.slice(0, i + 1);
            for (let j = i + 1; j < rowKey.length; j++) {
              totalRowKey.push(COL_SPAN);
            }
            this.rowKeys.push(totalRowKey);
            this.rowTotals[parentKey] = this.aggregator();
          }
          if (measureValue != null) {
            // add totals for each parent key with measure value
            if (i < rowKey.length - 2) {
              parentKeyArray.push(measureValue);
            }
            parentKey = parentKeyArray.join(String.fromCharCode(0));
            if (!this.rowTotals[parentKey]) {
              const totalRowKey = rowKey.slice(0, i + 1);
              for (let j = i + 1; j < rowKey.length; j++) {
                if (measureValue && j === rowKey.length - 1) {
                  totalRowKey.push(measureValue);
                } else {
                  totalRowKey.push(BOTH_SPAN);
                }
              }
              this.rowKeys.push(totalRowKey);
              this.rowTotals[parentKey] = this.aggregator();
            }
          }
        }
      }
      if (this.config.showRowTotals) {
        for (let i = 0; i < rowsLen - 1; i++) {
          const parentKeyArray = rowKey.slice(0, i + 1);
          let parentKey = parentKeyArray.join(String.fromCharCode(0));
          if (this.config.showColumnTotals) {
            const aggr = this.rowTotals[parentKey];
            if (aggr) {
              aggr.push(record);
            }
          }
          if (measureValue != null) {
            parentKeyArray.push(measureValue);
            parentKey = parentKeyArray.join(String.fromCharCode(0));
            const aggr = this.rowTotals[parentKey];
            if (aggr) {
              aggr.push(record);
            }
          }
        }
        this.rowTotals[flatRowKey].push(record);
      }
    }

    if (colKey.length !== 0) {
      if (!this.colTotals[flatColKey]) {
        this.colKeys.push(colKey);
        this.colTotals[flatColKey] = this.aggregator();
        for (let j = 0; j < colKey.length - 1; j++) {
          const parentColKey = colKey.slice(0, j + 1).join(String.fromCharCode(0));
          if (!this.colTotals[parentColKey]) {
            const totalColKey = colKey.slice(0, j + 1);
            for (let k = j + 1; k < colKey.length; k++) {
              totalColKey.push(ROW_SPAN);
            }
            this.colKeys.push(totalColKey);
            this.colTotals[parentColKey] = this.aggregator();
          }
        }
      }
      if (this.config.showColumnTotals) {
        for (let j = 0; j < colKey.length - 1; j++) {
          const parentColKey = colKey.slice(0, j + 1).join(String.fromCharCode(0));
          this.colTotals[parentColKey].push(record);
        }
        this.colTotals[flatColKey].push(record);
      }
    }

    if (colKey.length !== 0 && rowsLen !== 0) {
      for (let i = 0; i < rowsLen; i++) {
        const parentKeyArray = rowKey.slice(0, i + 1);
        let parentRowKey = parentKeyArray.join(String.fromCharCode(0));
        if (!this.tree[parentRowKey]) {
          this.tree[parentRowKey] = {};
        }
        for (let j = 0; j < colKey.length; j++) {
          const parentColKey = colKey.slice(0, j + 1).join(String.fromCharCode(0));
          if (!this.tree[parentRowKey][parentColKey]) {
            this.tree[parentRowKey][parentColKey] = this.aggregator();
          }
        }
        if (measureValue != null) {
          parentKeyArray.push(measureValue);
          parentRowKey = parentKeyArray.join(String.fromCharCode(0));
          if (!this.tree[parentRowKey]) {
            this.tree[parentRowKey] = {};
          }
          for (let j = 0; j < colKey.length; j++) {
            const parentColKey = colKey.slice(0, j + 1).join(String.fromCharCode(0));
            if (!this.tree[parentRowKey][parentColKey]) {
              this.tree[parentRowKey][parentColKey] = this.aggregator();
            }
          }
        }
      }

      for (let i = 0; i < rowsLen; i++) {
        const parentKeyArray = rowKey.slice(0, i + 1);
        let parentRowKey = parentKeyArray.join(String.fromCharCode(0));
        if (this.config.showColumnTotals || i === rowKey.length - 1) {
          for (let j = 0; j < colKey.length; j++) {
            const parentColKey = colKey.slice(0, j + 1).join(String.fromCharCode(0));
            this.tree[parentRowKey][parentColKey].push(record);
          }
        }
        if (measureValue != null) {
          if (i < rowKey.length - 1) {
            parentKeyArray.push(measureValue);
          }
          parentRowKey = parentKeyArray.join(String.fromCharCode(0));
          for (let j = 0; j < colKey.length; j++) {
            const parentColKey = colKey.slice(0, j + 1).join(String.fromCharCode(0));
            this.tree[parentRowKey][parentColKey].push(record);
          }
        }
      }
    }
  };

  getAggregator = (rowKey: Array<string>, colKey: Array<string>): Aggregator<Readonly<TItem>> => {
    let agg: Aggregator<Readonly<TItem>> | undefined;
    const flatRowKey = rowKey.filter((v) => !SPANS.includes(v)).join(String.fromCharCode(0));
    const flatColKey = colKey.filter((v) => !SPANS.includes(v) && v !== COL_VALUE_SPAN).join(String.fromCharCode(0));
    if (rowKey.length === 0 && colKey.length === 0) {
      agg = this.allTotal;
    } else if (rowKey.length === 0) {
      agg = this.colTotals[flatColKey];
    } else if (colKey.length === 0) {
      agg = this.rowTotals[flatRowKey];
    } else {
      agg = this.tree[flatRowKey]?.[flatColKey];
    }
    const config = this.config;
    return (
      agg || {
        values() {
          return config.values.map(() => 0);
        },
        format() {
          return '';
        },
        push() {},
      }
    );
  };

  // returns the header rows
  getHeader(): ReadonlyArray<ReadonlyArray<string>> {
    const colKeys = this.getColKeys();
    if (colKeys.length === 0) {
      colKeys.push([]);
    }

    const headerRows: Array<Array<string>> = [];
    const values = this.config.values;
    const len = Math.max(colKeys[0].length, 1);
    for (let i = 0; i < len; i++) {
      const headerRow: Array<string> = this.config.rows.map((r) => {
        if (i > 0) {
          return ROW_SPAN;
        }
        return r;
      });
      if (this.config.measure != null) {
        if (i > 0) {
          headerRow.push(ROW_SPAN);
        } else {
          headerRow.push(this.config.measure);
        }
      }
      if (colKeys.length === 1 && colKeys[0].length === 0) {
        headerRow.push(this.config.aggregatorName ?? 'Count');
      } else {
        colKeys.forEach((c, idx) => {
          let val = c[i];
          if (i === len - 1) {
            // last row value is always unique
            headerRow.push(val);
            return;
          }
          const prevC = colKeys[idx - 1];
          let span = !!prevC;
          for (let j = i; prevC && j >= 0; j--) {
            if (prevC[j] !== c[j]) {
              span = false;
              break;
            }
          }
          if (span) {
            val = COL_SPAN;
          }
          headerRow.push(val);
        });
      }
      if (this.config.showRowTotals && this.config.cols.length) {
        let label = totalLabel(this.config.aggregatorName);
        if (this.config.getTotalLabel) {
          label = this.config.getTotalLabel({
            aggregatorName: this.config.aggregatorName,
            defaultLabel: label,
            values: this.config.values,
            location: 'header',
          });
        }
        headerRow.push(i === 0 ? label : ROW_SPAN);
      }
      headerRows.push(headerRow);
    }
    if (values.length > 1) {
      const headerRow: Array<string> = this.config.rows.map(() => ROW_SPAN);
      if (this.config.measure != null) {
        headerRow.push(ROW_SPAN);
      }
      colKeys.forEach(() => {
        headerRow.push(COL_VALUE_SPAN);
      });
      if (this.config.showRowTotals && this.config.cols.length) {
        headerRow.push(COL_VALUE_SPAN);
      }
      headerRows.push(headerRow);
    }
    return headerRows;
  }

  getCellData(rowIndex: number, columnIndex: number): Partial<Record<TColumnKey, string>> {
    const data: Partial<Record<TColumnKey, string>> = {};
    if (rowIndex !== -1) {
      const row = this.getRowKeys()[rowIndex];
      this.config.rows.forEach((r, index) => {
        if (!SPANS.includes(row[index])) {
          data[r] = row[index];
        }
      });
      if (this.config.measure != null) {
        data[this.config.measure] = row[this.config.rows.length];
      }
    }
    if (columnIndex < this.getColKeys().length) {
      const col = this.getColKeys()[columnIndex];
      this.config.cols.forEach((c, index) => {
        if (!SPANS.includes(col[index])) {
          data[c] = col[index];
        }
      });
    }
    return data;
  }

  // returns the pivot body rows
  getTableData(): Array<Array<string | Array<string>>> {
    const rowKeys = this.getRowKeys();
    const colKeys = this.getColKeys();
    if (rowKeys.length === 0) {
      return [];
    }
    if (colKeys.length === 0) {
      colKeys.push([]);
    }

    const result: Array<Array<string | Array<string>>> = [];
    let prevRow: Array<string | Array<string>> = [];
    const len = rowKeys.length;
    for (let i = 0; i < len; i++) {
      const thisRow: Array<string | Array<string>> = [];
      const row: Array<string | Array<string>> = [];
      const r = rowKeys[i];
      for (let j = 0; j < r.length; j++) {
        let val = r[j];
        if (j === r.length - 1) {
          // last row value is always unique
          row.push(val);
          break;
        }
        let span = true;
        for (let k = j; k >= 0; k--) {
          if (!isEqual(prevRow[k], r[k])) {
            span = false;
            break;
          }
        }
        if (span) {
          thisRow[j] = val;
          if (r.includes(BOTH_SPAN) && SPANS.includes(val)) {
            val = BOTH_SPAN;
          } else {
            val = ROW_SPAN;
          }
        } else {
          thisRow[j] = val;
        }
        row.push(val);
      }
      const hideZeroValues = this.config.hideZeroValues;
      for (let k = 0; k < colKeys.length; k++) {
        const c = colKeys[k];
        const aggregator = this.getAggregator(r, c);
        const vals = aggregator.values();
        const values = vals.map((val) => (val === 0 && hideZeroValues ? '' : aggregator.format(val)));
        row.push(values);
      }
      if (this.config.cols.length) {
        const aggregator = this.getAggregator(r, []);
        const values = aggregator.values();
        const vals = values.map((value) => (value === 0 && hideZeroValues ? '' : aggregator.format(value)));
        row.push(vals);
      }
      result.push(row);
      prevRow = thisRow;
    }
    return result;
  }
}

function forEachRecord<TItem>(
  input: ReadonlyArray<Readonly<TItem>>,
  processRecord: (record: Readonly<TItem>) => void,
): void {
  if (Array.isArray(input)) {
    const len = input.length;
    for (let i = 0; i < len; i++) {
      const row = input[i];
      processRecord(row);
    }
    return;
  }
  throw new Error('input data must be an array of records');
}

export { PivotData };
