/* Copyright (c) 2024-present WAYVO Corp. */

import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import Papa from 'papaparse';
import { usePivotColumnCollapseTree } from './PivotColumnCollapseTreeContext';
import { usePivotColumnsContext, usePivotDataContext } from './PivotContext';
import { usePivotRowCollapseTree } from './PivotRowCollapseTreeContext';
import { COL_VALUE_SPAN, SPANS } from './PivotTypes';

export default function PivotCsvDownloadButton() {
  const pivot = usePivotDataContext<string, unknown>();
  const columns = usePivotColumnsContext<string>();
  const rowTree = usePivotRowCollapseTree();
  const columnTree = usePivotColumnCollapseTree();

  function exportToCSV() {
    if (pivot == null) {
      return;
    }
    const totalRows = rowTree.totalVisible();
    const totalColumns = columnTree.totalVisible();
    const header = pivot.getHeader();
    const data = pivot.getTableData();
    const visibleHeader = [];
    for (let i = 0; i < header.length; ++i) {
      const row = [];
      const origRow = header[i];
      for (let j = 0; j < totalColumns; ++j) {
        const idx = columnTree.actualIndex(j);
        let label = origRow[idx];
        if (label === COL_VALUE_SPAN) {
          label = pivot.config.values.map((col) => columns.find((c) => c.key === col)?.label ?? col).join('; ');
        } else if (i === 0 && idx < pivot.config.rows.length) {
          const colKey = pivot.config.rows[idx];
          label = columns.find((c) => c.key === colKey)?.label ?? colKey;
        }
        row.push(label);
      }
      visibleHeader.push(row);
    }
    const visibleRows = [];
    for (let i = 0; i < totalRows; ++i) {
      const row = [];
      const origRow = data[rowTree.actualIndex(i)];
      for (let j = 0; j < totalColumns; ++j) {
        const idx = columnTree.actualIndex(j);
        let val = origRow[idx];
        if (Array.isArray(val)) {
          val = val.join('; ');
          if (val.replace(';', '').trim() === '') {
            val = '';
          }
        }
        row.push(val);
      }
      visibleRows.push(row);
    }
    const rows = [...visibleHeader, ...visibleRows].map((row) =>
      row.map((value) => (SPANS.includes(value) ? '' : value)),
    );
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pivot-data.csv';
    a.click();
  }

  return (
    <Button variant="outline" size="icon" onClick={exportToCSV} data-testid="csv-download">
      <Download />
    </Button>
  );
}
