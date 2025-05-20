/* Copyright (c) 2024-present WAYVO Corp. */

import { cn } from '@/lib/utils';
import type { ComponentType } from 'react';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import type { GridChildComponentProps } from 'react-window';
import { VariableSizeGrid as Grid } from 'react-window';
import { PivotHorizontalScrollbar, PivotVerticalScrollbar, scrollbarSize } from './PivotScrollbar';
import type { ItemData } from './PivotTypes';

const styles = {
  grid: 'overflow-hidden',
  hideScrollbar: 'scrollbar-hide',
  borderRight: 'flex flex-shrink-0 overflow-hidden border-r-2 border-r-solid border-r-neutral-400',
};

export type OnGridScrollCallback = (props: {
  scrollLeft: number;
  scrollTop: number;
  scrollUpdateWasRequested: boolean;
}) => void;

export default function PivotMultiGrid<T>({
  BodyCell,
  FooterCell,
  HeaderCell,
  data,
  fixedColumnCount,
  footerRows,
  getColumnWidth,
  headerRows,
  height,
  rowHeight,
  totalColumns,
  totalRows,
  width,
}: {
  BodyCell: ComponentType<GridChildComponentProps<ItemData<T>>>;
  FooterCell: ComponentType<GridChildComponentProps<ItemData<T>>>;
  HeaderCell: ComponentType<GridChildComponentProps<ItemData<T>>>;
  data: T;
  fixedColumnCount: number;
  footerRows: number;
  getColumnWidth: (index: number) => number;
  headerRows: number;
  height: number;
  rowHeight: number;
  totalColumns: number;
  totalRows: number;
  width: number;
}) {
  const bodyGridRef = useRef<Grid<ItemData<T>> | null>(null);
  const headerGridRef = useRef<Grid<ItemData<T>> | null>(null);
  const footerGridRef = useRef<Grid<ItemData<T>> | null>(null);
  const fixedBodyGridRef = useRef<Grid<ItemData<T>> | null>(null);
  const fixedHeaderGridRef = useRef<Grid<ItemData<T>> | null>(null);
  const fixedFooterGridRef = useRef<Grid<ItemData<T>> | null>(null);
  const mainBodyRef = useRef<HTMLDivElement | null>(null);
  const mainHeaderRef = useRef<HTMLDivElement | null>(null);
  const mainFooterRef = useRef<HTMLDivElement | null>(null);
  const leftBodyRef = useRef<HTMLDivElement | null>(null);
  const leftHeaderRef = useRef<HTMLDivElement | null>(null);
  const leftFooterRef = useRef<HTMLDivElement | null>(null);
  const vScrollRef = useRef<HTMLDivElement | null>(null);
  const hScrollRef = useRef<HTMLDivElement | null>(null);
  const leftHScrollRef = useRef<HTMLDivElement | null>(null);
  const headerHeight = headerRows * rowHeight;
  const footerHeight = footerRows * rowHeight;
  const bodyHeight = height - headerHeight - footerHeight;
  const scrollBarSize = useMemo(() => scrollbarSize(), []);

  const leftScrollableWidth = useMemo(() => {
    let width = 0;
    for (let i = 0; i < fixedColumnCount; i++) {
      width += getColumnWidth(i);
    }
    return width;
  }, [getColumnWidth, fixedColumnCount]);

  const _getScrollableColumnWidth = useCallback(
    (index: number): number => {
      // Logic to determine column width, potentially variable
      return getColumnWidth(index + fixedColumnCount);
    },
    [fixedColumnCount, getColumnWidth],
  );

  const scrollableWidth = useMemo(() => {
    let width = 0;
    for (let i = fixedColumnCount; i < totalColumns; i++) {
      width += _getScrollableColumnWidth(i);
    }
    return width;
  }, [fixedColumnCount, totalColumns, _getScrollableColumnWidth]);

  let fixedWidth = Math.min(width / 2, leftScrollableWidth);
  const showVerticalScrollbar = bodyHeight < totalRows * rowHeight;

  let extraWidth = useMemo(() => {
    let w = width - fixedWidth - scrollableWidth - (showVerticalScrollbar ? scrollBarSize : 0);
    if (w < 0) {
      w = 0;
    }
    return w;
  }, [width, fixedWidth, scrollableWidth, showVerticalScrollbar, scrollBarSize]);

  if (fixedWidth < leftScrollableWidth && extraWidth > 0) {
    // If there is extra space, we can use it to reduce the scroll on the fixed section
    const w = Math.min(leftScrollableWidth - fixedWidth, extraWidth);
    extraWidth -= w;
    fixedWidth += w;
  }

  const getScrollableColumnWidthWithExtraWidth = useCallback(
    (index: number): number => {
      let w = getColumnWidth(index + fixedColumnCount);
      if (extraWidth > 0) {
        const share = Math.floor(extraWidth / (totalColumns - fixedColumnCount));
        w += share;
      }
      return w;
    },
    [extraWidth, fixedColumnCount, getColumnWidth, totalColumns],
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: must reset when column width changes
  useEffect(() => {
    fixedHeaderGridRef.current?.resetAfterColumnIndex(0);
    fixedBodyGridRef.current?.resetAfterColumnIndex(0);
    fixedFooterGridRef.current?.resetAfterColumnIndex(0);
    headerGridRef.current?.resetAfterColumnIndex(0);
    bodyGridRef.current?.resetAfterColumnIndex(0);
    footerGridRef.current?.resetAfterColumnIndex(0);
  }, [getColumnWidth, getScrollableColumnWidthWithExtraWidth]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const el = mainBodyRef.current;
    const headerEl = mainHeaderRef.current;
    const footerEl = mainFooterRef.current;
    if (!el || !headerEl || !footerEl) {
      return;
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        const x = e.deltaX;
        const y = e.deltaY;
        let el = hScrollRef.current;
        if (Math.abs(x) > Math.abs(y) && el) {
          el.scrollLeft += x;
        }
        el = vScrollRef.current;
        if (Math.abs(x) <= Math.abs(y) && el) {
          el.scrollTop += y;
        }
        rafRef.current = null;
      });
    };
    el.addEventListener('wheel', onWheel, { capture: true });
    headerEl.addEventListener('wheel', onWheel, { capture: true });
    footerEl.addEventListener('wheel', onWheel, { capture: true });
    return () => {
      el.removeEventListener('wheel', onWheel, { capture: true });
      headerEl.removeEventListener('wheel', onWheel, { capture: true });
      footerEl.removeEventListener('wheel', onWheel, { capture: true });
    };
  }, []);

  useEffect(() => {
    const el = leftBodyRef.current;
    const headerEl = leftHeaderRef.current;
    const footerEl = leftFooterRef.current;
    if (!el || !headerEl || !footerEl) {
      return;
    }
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (rafRef.current != null) {
        cancelAnimationFrame(rafRef.current);
      }
      rafRef.current = requestAnimationFrame(() => {
        const x = e.deltaX;
        const y = e.deltaY;
        let el = leftHScrollRef.current;
        if (Math.abs(x) > Math.abs(y) && el) {
          el.scrollLeft += x;
        }
        el = vScrollRef.current;
        if (Math.abs(x) <= Math.abs(y) && el) {
          el.scrollTop += y;
        }
        rafRef.current = null;
      });
    };
    el.addEventListener('wheel', onWheel, { capture: true });
    headerEl.addEventListener('wheel', onWheel, { capture: true });
    footerEl.addEventListener('wheel', onWheel, { capture: true });
    return () => {
      el.removeEventListener('wheel', onWheel, { capture: true });
      headerEl.removeEventListener('wheel', onWheel, { capture: true });
      footerEl.removeEventListener('wheel', onWheel, { capture: true });
    };
  }, []);

  const bodyWidth = width - fixedWidth;

  const fixedHeaderData = useMemo((): ItemData<T> => {
    return {
      startColumnIndex: 0,
      endColumnIndex: fixedColumnCount - 1,
      startRowIndex: 0,
      endRowIndex: headerRows - 1,
      data,
    };
  }, [data, fixedColumnCount, headerRows]);

  const scrollableHeaderData = useMemo((): ItemData<T> => {
    return {
      startColumnIndex: fixedColumnCount,
      endColumnIndex: totalColumns - 1,
      startRowIndex: 0,
      endRowIndex: headerRows - 1,
      data,
    };
  }, [data, headerRows, fixedColumnCount, totalColumns]);

  const fixedBodyData = useMemo((): ItemData<T> => {
    return {
      startColumnIndex: 0,
      endColumnIndex: fixedColumnCount - 1,
      startRowIndex: 0,
      endRowIndex: totalRows - 1,
      data,
    };
  }, [data, totalRows, fixedColumnCount]);

  const scrollableBodyData = useMemo((): ItemData<T> => {
    return {
      startColumnIndex: fixedColumnCount,
      endColumnIndex: totalColumns - 1,
      startRowIndex: 0,
      endRowIndex: totalRows - 1,
      data,
    };
  }, [data, fixedColumnCount, totalRows, totalColumns]);

  const fixedFooterData = useMemo((): ItemData<T> => {
    return {
      startColumnIndex: 0,
      endColumnIndex: fixedColumnCount - 1,
      startRowIndex: 0,
      endRowIndex: 0,
      data,
    };
  }, [data, fixedColumnCount]);

  const scrollableFooterData = useMemo((): ItemData<T> => {
    return {
      startColumnIndex: fixedColumnCount,
      endColumnIndex: totalColumns - 1,
      startRowIndex: 0,
      endRowIndex: 0,
      data,
    };
  }, [data, fixedColumnCount, totalColumns]);

  const getRowHeight = useCallback(() => {
    return rowHeight;
  }, [rowHeight]);

  const showHorizontalScrollbar = bodyWidth < scrollableWidth + (showVerticalScrollbar ? scrollBarSize : 0);

  return (
    <div
      data-testid="container"
      className={cn('bg-background', `hh-${height}ww-${width}`)}
      style={{ display: 'flex', flexDirection: 'column' }}
    >
      <div
        data-testid="header"
        style={{ display: 'flex', flexDirection: 'row', flexShrink: 0 }}
        className="bg-table-header text-table-header-foreground"
      >
        <div
          ref={leftHeaderRef}
          style={{
            width: `${fixedWidth}px`,
            height: `${headerHeight}px`,
          }}
          className={cn(styles.borderRight)}
        >
          {/* Fixed Header */}
          <Grid
            ref={fixedHeaderGridRef}
            columnCount={fixedColumnCount}
            rowCount={headerRows}
            columnWidth={getColumnWidth}
            rowHeight={getRowHeight}
            width={fixedWidth}
            height={headerHeight}
            overscanRowCount={0}
            estimatedRowHeight={rowHeight}
            estimatedColumnWidth={200}
            className={cn(styles.grid, styles.hideScrollbar)}
            itemData={fixedHeaderData}
          >
            {HeaderCell}
          </Grid>
        </div>
        <div
          ref={mainHeaderRef}
          style={{
            display: 'flex',
            flex: 1,
            width: `${bodyWidth + scrollBarSize}px`,
            height: `${headerHeight}px`,
            overflow: 'hidden',
          }}
        >
          {/* Scrollable Header */}
          <Grid
            ref={headerGridRef}
            columnCount={totalColumns - fixedColumnCount}
            rowCount={headerRows}
            columnWidth={getScrollableColumnWidthWithExtraWidth}
            rowHeight={getRowHeight}
            width={bodyWidth - (showVerticalScrollbar ? scrollBarSize : 0)} // Adjust based on the remaining space
            height={headerHeight}
            overscanRowCount={0}
            estimatedRowHeight={rowHeight}
            estimatedColumnWidth={200}
            className={cn(styles.grid, styles.hideScrollbar)}
            itemData={scrollableHeaderData}
          >
            {HeaderCell}
          </Grid>
        </div>
      </div>

      {/* Body Grids */}
      <div data-testid="body" style={{ display: 'flex', flex: 1 }}>
        <div
          ref={leftBodyRef}
          style={{
            width: `${fixedWidth}px`,
            height: `${bodyHeight}px`,
            position: 'relative',
          }}
          className={cn(styles.borderRight)}
        >
          {/* Fixed Columns */}
          <Grid
            ref={fixedBodyGridRef}
            columnCount={fixedColumnCount}
            rowCount={totalRows}
            columnWidth={getColumnWidth}
            rowHeight={getRowHeight}
            width={fixedWidth}
            height={bodyHeight - (leftScrollableWidth > fixedWidth || showHorizontalScrollbar ? scrollBarSize : 0)}
            overscanRowCount={2}
            estimatedRowHeight={rowHeight}
            estimatedColumnWidth={200}
            className={cn(styles.grid, styles.hideScrollbar)}
            itemData={fixedBodyData}
            style={{ overflow: 'scroll' }}
          >
            {BodyCell}
          </Grid>
          {leftScrollableWidth > fixedWidth && (
            <PivotHorizontalScrollbar
              scrollRef={leftHScrollRef}
              width={fixedWidth}
              scrollWidth={leftScrollableWidth}
              onScroll={(scrollLeft) => {
                fixedBodyGridRef.current?.scrollTo({ scrollLeft });
                fixedHeaderGridRef.current?.scrollTo({ scrollLeft });
                fixedFooterGridRef.current?.scrollTo({ scrollLeft });
              }}
            />
          )}
        </div>
        <div
          ref={mainBodyRef}
          style={{
            display: 'flex',
            flex: 1,
            width: `${bodyWidth}px`,
            height: `${bodyHeight}px`,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Main Scrollable Body */}
          <Grid
            ref={bodyGridRef}
            columnCount={totalColumns - fixedColumnCount}
            rowCount={totalRows}
            columnWidth={getScrollableColumnWidthWithExtraWidth}
            rowHeight={getRowHeight}
            width={bodyWidth - (showVerticalScrollbar ? scrollBarSize : 0)} // Adjust based on the remaining space
            height={bodyHeight - (showHorizontalScrollbar ? scrollBarSize : 0)}
            overscanRowCount={2}
            estimatedRowHeight={rowHeight}
            estimatedColumnWidth={200}
            className={cn(styles.grid, styles.hideScrollbar)}
            itemData={scrollableBodyData}
            style={{ overflow: 'scroll' }}
          >
            {BodyCell}
          </Grid>
          {showVerticalScrollbar && (
            <PivotVerticalScrollbar
              scrollRef={vScrollRef}
              height={bodyHeight - (showHorizontalScrollbar ? scrollBarSize : 0)}
              scrollHeight={totalRows * rowHeight}
              onScroll={(scrollTop) => {
                fixedBodyGridRef.current?.scrollTo({ scrollTop });
                bodyGridRef.current?.scrollTo({ scrollTop });
              }}
            />
          )}
          {showHorizontalScrollbar && (
            <PivotHorizontalScrollbar
              scrollRef={hScrollRef}
              width={bodyWidth - (showVerticalScrollbar ? scrollBarSize : 0)}
              scrollWidth={scrollableWidth + (showVerticalScrollbar ? scrollBarSize : 0)}
              onScroll={(scrollLeft) => {
                bodyGridRef.current?.scrollTo({ scrollLeft });
                headerGridRef.current?.scrollTo({ scrollLeft });
                footerGridRef.current?.scrollTo({ scrollLeft });
              }}
            />
          )}
        </div>
      </div>

      <div data-testid="footer" style={{ display: 'flex', flexDirection: 'row', flexShrink: 0 }}>
        <div
          ref={leftFooterRef}
          style={{
            width: `${fixedWidth}px`,
            height: `${footerHeight}px`,
          }}
          className={cn(styles.borderRight)}
        >
          {/* Fixed Footer */}
          <Grid
            ref={fixedFooterGridRef}
            columnCount={fixedColumnCount}
            rowCount={footerRows}
            columnWidth={getColumnWidth}
            rowHeight={getRowHeight}
            width={fixedWidth}
            height={footerHeight}
            overscanRowCount={0}
            estimatedRowHeight={rowHeight}
            estimatedColumnWidth={200}
            className={cn(styles.grid, styles.hideScrollbar)}
            itemData={fixedFooterData}
          >
            {FooterCell}
          </Grid>
        </div>
        <div
          ref={mainFooterRef}
          style={{
            display: 'flex',
            flex: 1,
            width: `${bodyWidth}px`,
            height: `${footerHeight}px`,
            overflow: 'hidden',
          }}
        >
          {/* Scrollable Footer */}
          <Grid
            ref={footerGridRef}
            columnCount={totalColumns - fixedColumnCount}
            rowCount={footerRows}
            columnWidth={getScrollableColumnWidthWithExtraWidth}
            rowHeight={getRowHeight}
            width={bodyWidth - (showVerticalScrollbar ? scrollBarSize : 0)} // Adjust based on the remaining space
            height={footerHeight}
            overscanRowCount={0}
            estimatedRowHeight={rowHeight}
            estimatedColumnWidth={200}
            className={cn(styles.grid, styles.hideScrollbar)}
            itemData={scrollableFooterData}
          >
            {FooterCell}
          </Grid>
        </div>
      </div>
    </div>
  );
}
