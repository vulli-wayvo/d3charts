import { describe, expect, test } from 'vitest';
import { PivotData } from '../PivotData';
import { type Item, TEST_DATA, type ColumnKey, getTextValue, getNumberValue } from './test-data';

function makePivot(multi = false, data: Array<Item> = TEST_DATA) {
  const pivot = new PivotData<ColumnKey, Item>({
    data,
    rows: ['category'],
    cols: ['region'],
    aggregatorName: 'Sum',
    values: multi ? ['price', 'qty'] : ['price'],
    getTextValue,
    getNumberValue,
    sorters: {},
    showRowTotals: true,
    showColumnTotals: true,
    hideZeroValues: true,
  });
  pivot.doSort();
  return pivot;
}

describe('DemandHubPivotData', () => {
  test('PivotData no data', () => {
    const p = makePivot(false, []);
    expect(p.getColKeys()).toEqual([]);
    expect(p.getRowKeys()).toEqual([]);
    expect(p.getHeader()).toEqual([['category', 'Sum', 'Total Sum']]);
    expect(p.getTableData()).toEqual([]);
  });

  test('col & row keys', () => {
    const p = makePivot();
    expect(p.getColKeys()).toEqual([['UK'], ['US']]);
    expect(p.getRowKeys()).toEqual([['A'], ['B']]);
  });

  test('header', () => {
    const p = makePivot();
    expect(p.getHeader()).toEqual([['category', 'UK', 'US', 'Total Sum']]);
  });

  test('header multi-value', () => {
    const p = makePivot(true);
    expect(p.getHeader()).toEqual([
      ['category', 'UK', 'US', 'Total Sum'],
      ['$row-span$', '$col-value-span$', '$col-value-span$', '$col-value-span$'],
    ]);
  });

  test('table data', () => {
    const p = makePivot();
    expect(p.getTableData()).toEqual([
      ['A', ['10.00'], ['10.00'], ['20.00']],
      ['B', ['26.00'], ['26.00'], ['52.00']],
    ]);
  });

  test('table data multi-value', () => {
    const p = makePivot(true);
    expect(p.getTableData()).toEqual([
      ['A', ['10.00', '4.00'], ['10.00', '4.00'], ['20.00', '8.00']],
      ['B', ['26.00', '4.00'], ['26.00', '4.00'], ['52.00', '8.00']],
    ]);
  });

  test('col total', () => {
    const p = makePivot();
    const aggregator = p.getAggregator([], ['US']);
    const total = aggregator.format(aggregator.values()[0]);
    expect(total).toEqual('36.00');
  });

  test('col total multi-value', () => {
    const p = makePivot(true);
    const aggregator = p.getAggregator([], ['US']);
    const total = aggregator.values();
    expect(total).toEqual([36, 8]);
  });

  test('row total', () => {
    const p = makePivot();
    const aggregator = p.getAggregator(['A'], []);
    const total = aggregator.format(aggregator.values()[0]);
    expect(total).toEqual('20.00');
  });

  test('row total multi-value', () => {
    const p = makePivot(true);
    const aggregator = p.getAggregator(['A'], []);
    const total = aggregator.values();
    expect(total).toEqual([20, 8]);
  });

  test('grand total', () => {
    const p = makePivot();
    const aggregator = p.getAggregator([], []);
    const grantTotal = aggregator.format(aggregator.values()[0]);
    expect(grantTotal).toEqual('72.00');
  });

  test('grand total multi-value', () => {
    const p = makePivot(true);
    const aggregator = p.getAggregator([], []);
    const grantTotal = aggregator.values();
    expect(grantTotal).toEqual([72, 16]);
  });
});
