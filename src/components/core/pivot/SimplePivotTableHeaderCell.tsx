/* Copyright (c) 2024-present WAYVO Corp. */

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MinusCircleIcon, PlusCircleIcon } from 'lucide-react';
import React, { type CSSProperties, memo, useCallback, useMemo } from 'react';
import ExpandCollapseIcon from './ExpandCollapseIcon';
import { usePivotSettingsContext, usePivotSettingsSetterContext } from './PivotContext';
import PivotSettings from './PivotSettings';
import type { ItemData, PivotColumn, PivotItemDataInternal, SortDirection } from './PivotTypes';
import { COL_SPAN, COL_VALUE_SPAN, ROW_SPAN } from './PivotTypes';
import { makePivotItemData } from './PivotUtils';
import { SimplePivotTableCell, alignmentStyles, fontStyles, paddingStyles } from './SimplePivotTableCell';
import SortMenu from '../common/SortMenu';

const styles = {
  wrapper: 'flex overflow-hidden h-full box-border',
  outer: 'overflow-hidden text-ellipsis whitespace-nowrap box-border',
  cell: 'block w-full overflow-hidden text-ellipsis whitespace-nowrap box-border',
  borderLeft: 'border-l',
  flexGrow: 'flex-grow',
  ellipsis: 'overflow-hidden text-ellipsis',
  dragHandlePlaceHolder: 'w-4 h-full ml-2',
  dragHandle: 'absolute right-0 top-0 bottom-0',
  dragHandleBar: 'w-4 h-full',
  hoveredDragHandle: 'bg-highlight-cell-background',
  activeDragHandle: 'bg-highlight-cell-background',
};

function isArrayEqual(a: Array<string>, b: Array<string>): boolean {
  if (a.length !== b.length) {
    return false;
  }
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) {
      return false;
    }
  }
  return true;
}

function SimplePivotTableHeaderCell<ColumnKey extends string, Item>({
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
  const settings = usePivotSettingsContext<ColumnKey>();
  const setSettings = usePivotSettingsSetterContext<ColumnKey>();
  // const [dragging, setDragging] = useState(false);
  // const [startWidth, setStartWidth] = useState(0);
  // const updateColumnWidth = usePivotUpdateColumnWidthContext<ColumnKey>();

  const {
    columns,
    dispatch,
    density,
    disableSort,
    getActualColumnIndex,
    getCellStyle,
    header,
    hideBorders,
    hideExpandCollapseIcons,
    hideFilters,
    isColumnCollapsed,
    pivot,
    removeColumnLines,
    removeRowLines,
    searchSourceMap,
    // setFilters,
  } = data.data;
  const actualColumnIndex = getActualColumnIndex(columnIndex + data.startColumnIndex);

  const handleExpandCollapse = useCallback(
    (isExpanded: boolean) =>
      isExpanded
        ? dispatch({
            type: 'expandColumn',
            rowIndex,
            columnIndex: actualColumnIndex,
          })
        : dispatch({
            type: 'collapseColumn',
            rowIndex,
            columnIndex: actualColumnIndex,
          }),
    [actualColumnIndex, dispatch, rowIndex],
  );

  const colKeys = useMemo(() => {
    const _colKeys: Array<string> = [];
    for (let i = 0; i <= rowIndex && pivot.config.cols.length; i++) {
      let val = header[i][actualColumnIndex];
      if (val === ROW_SPAN) {
        continue;
      }

      if (rowIndex === 0 && header[i].length === actualColumnIndex + 1 && val.startsWith('Total')) {
        break;
      }
      let j = actualColumnIndex;
      while (COL_SPAN === val) {
        j--;
        val = header[i][j];
      }
      _colKeys.push(val);
    }
    return _colKeys;
  }, [actualColumnIndex, header, pivot.config.cols.length, rowIndex]);

  const handleSort = useCallback(
    async (newSortState?: SortDirection) => {
      setSettings((s) => {
        const newSettings = { ...s };
        if (newSortState != null) {
          newSettings.sort = {
            colKeys,
            direction: newSortState,
          };
        } else {
          newSettings.sort = undefined;
        }
        return newSettings;
      });
    },
    [colKeys, setSettings],
  );

  if (!pivot) {
    return null;
  }

  const value = header[rowIndex][actualColumnIndex];

  const nextColumnValue = header[rowIndex][actualColumnIndex + 1];
  let column: PivotColumn<ColumnKey> | undefined;

  let label = value;
  if (label === ROW_SPAN || label === COL_SPAN) {
    label = '';
  }
  let tooltip: React.ReactNode | undefined;
  let labelNode: React.ReactNode = label;
  if (data.startColumnIndex === 0 && rowIndex === 0) {
    const colKey =
      pivot.config.measure != null && actualColumnIndex === pivot.config.rows.length
        ? pivot.config.measure
        : pivot.config.rows[actualColumnIndex];
    column = columns.find((c) => c.key === colKey);
    label = column?.label ?? label;
    labelNode = label;
    if (label !== '') {
      labelNode = (
        <span
          className={cn(
            styles.cell,
            (column?.alignment === 'center' || column?.dataType === 'Number') && alignmentStyles.center,
            column?.alignment === 'end' && alignmentStyles.end,
            (column?.alignment ?? 'start') === 'start' && alignmentStyles.start,
          )}
        >
          {label}
        </span>
      );
    }
    if (column?.tooltip != null) {
      // tooltip = (
      //   <XDSTooltip data-testid="xds-tooltip-content" alignment="center" content={<XDSText>{column.tooltip}</XDSText>}>
      //     <XDSFlexbox alignItems="center">
      //       {labelNode}
      //       <XDSIcon color="secondary" icon={fbicon.filled('info-circle', 12)} className={xdsMargin.start4} />
      //     </XDSFlexbox>
      //   </XDSTooltip>
      // );
    }
  } else if (value === COL_VALUE_SPAN) {
    const totalWidth = pivot.config.values
      .map((v) => columns.find((c) => c.key === v)?.width ?? 200)
      .reduce((a, b) => a + b, 0);
    tooltip = (
      <div className={cn(styles.wrapper)}>
        {pivot.config.values.map((v, idx) => {
          const column = columns.find((c) => c.key === v);
          return (
            <div
              key={column?.key}
              className={cn(styles.outer, idx > 0 ? styles.borderLeft : null)}
              style={{
                width: `${Math.floor(((column?.width ?? 200) / totalWidth) * 100)}%`,
              }}
            >
              <span
                className={cn(
                  styles.cell,
                  paddingStyles[density],
                  column?.alignment === 'center' && alignmentStyles.center,
                  column?.alignment === 'end' && alignmentStyles.end,
                  (column?.alignment ?? 'start') === 'start' && alignmentStyles.start,
                )}
              >
                {column?.label ?? ''}
              </span>
            </div>
          );
        })}
      </div>
    );
  }

  const showExpandCollapseIcon =
    data.startColumnIndex !== 0 &&
    rowIndex < data.endRowIndex &&
    value !== ROW_SPAN &&
    value !== COL_SPAN &&
    nextColumnValue === COL_SPAN &&
    !hideExpandCollapseIcons;

  const searchSource =
    rowIndex === 0 && data.startColumnIndex === 0
      ? searchSourceMap.getSearchSource(
          actualColumnIndex === pivot.config.rows.length && pivot.config.measure != null
            ? pivot.config.measure
            : pivot.config.rows[actualColumnIndex],
        )
      : undefined;

  const sortState =
    !disableSort && settings.sort && isArrayEqual(settings.sort.colKeys, colKeys)
      ? settings.sort?.direction
      : undefined;

  const showExpandAllIcon =
    rowIndex === 0 &&
    data.startColumnIndex === 0 &&
    columnIndex === 0 &&
    !hideExpandCollapseIcons &&
    pivot.config.cols.length < 2 &&
    pivot.config.rows.length > 1;

  const showSortIcon = !disableSort && data.startColumnIndex !== 0 && label && value !== COL_VALUE_SPAN;

  const showFilterIcon = !hideFilters && searchSource != null;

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
      type="header"
      value={value}
      className={cn(
        value !== COL_VALUE_SPAN && paddingStyles[density],
        getCellStyle?.({
          data: makePivotItemData(data),
          rowIndex,
          columnIndex,
          isScrolling,
          type: 'header',
        }),
      )}
    >
      {showExpandCollapseIcon ? (
        <div className="shrink-0">
          <ExpandCollapseIcon
            dataTestId={`ech-${rowIndex}-${actualColumnIndex}`}
            isExpanded={!isColumnCollapsed(rowIndex, actualColumnIndex)}
            // title={isColumnCollapsed(rowIndex, actualColumnIndex) ? 'Expand' : 'Collapse'}
            onClick={handleExpandCollapse}
          />
        </div>
      ) : null}
      <div className="flex-1 overflow-hidden">
        <div className="flex w-full items-center justify-between gap-2">
          <div
            className={cn(
              fontStyles[density],
              styles.flexGrow,
              styles.ellipsis,
              'w-full font-medium text-table-header-foreground',
              data.startColumnIndex !== 0 && alignmentStyles.end,
            )}
          >
            {tooltip ?? labelNode}
          </div>
          {(showExpandAllIcon || showSortIcon || showFilterIcon) && (
            <div className="flex shrink-0 items-center">
              {showExpandAllIcon && (
                <>
                  <Button
                    data-tip="Expand All"
                    onClick={() =>
                      dispatch({
                        type: 'expandAll',
                      })
                    }
                    variant="ghost"
                    size="icon"
                    className="hidden text-table-header-foreground hover:bg-table-header-accent group-hover/cell:flex"
                    data-testid="expand-all"
                  >
                    <PlusCircleIcon className="size-4" />
                  </Button>
                  <Button
                    data-tip="Collapse All"
                    onClick={() => {
                      dispatch({
                        type: 'collapseAll',
                      });
                    }}
                    variant="ghost"
                    size="icon"
                    className="hidden hover:bg-table-header-accent group-hover/cell:flex"
                    data-testid="collapse-all"
                  >
                    <MinusCircleIcon className="size-4 text-table-header-foreground" />
                  </Button>
                  {/* <PivotSettings /> */}
                </>
              )}
              {showSortIcon && (
                <SortMenu
                  sortDirection={sortState}
                  onSort={handleSort}
                  className={cn(
                    'hover:bg-table-header-accent group-hover/cell:flex [&[data-state=open]]:flex',
                    sortState ? 'flex' : 'hidden',
                  )}
                  iconClassName="text-table-header-foreground"
                />
              )}
              {/* {showFilterIcon && searchSource != null && (
                <PivotSearchableMultiSelector
                  label={label}
                  visible={hover}
                  searchSource={searchSource}
                  buttonSize={density === 'compact' ? 'compact' : 'default'}
                  onChange={(value: ReadonlyArray<string>) => {
                    const key: ColumnKey =
                      actualColumnIndex === pivot.config.rows.length && pivot.config.measure != null
                        ? pivot.config.measure
                        : pivot.config.rows[actualColumnIndex];

                    setFilters((prev) => {
                      return {
                        ...prev,
                        // $FlowFixMe[incompatible-type]
                        [key]: value,
                      };
                    });
                  }}
                />
              )} */}
            </div>
          )}
        </div>
        {rowIndex === 1 && data.startColumnIndex === 0 && columnIndex === 0 && !hideExpandCollapseIcons ? (
          <>
            <Button
              data-tip="Expand All"
              onClick={() =>
                dispatch({
                  type: 'expandAll',
                })
              }
              variant="ghost"
              size="icon"
              data-testid="expand-all"
              className="hover:bg-table-header-accent"
            >
              <PlusCircleIcon className="size-4" />
            </Button>
            <Button
              data-tip="Collapse All"
              onClick={() => {
                dispatch({
                  type: 'collapseAll',
                });
              }}
              variant="ghost"
              size="icon"
              data-testid="collapse-all"
              className="hover:bg-table-header-accent"
            >
              <MinusCircleIcon className="size-4" />
            </Button>
            <PivotSettings />
          </>
        ) : null}
      </div>
      {/* {rowIndex === 0 && data.startColumnIndex === 0 && (hover || dragging) && column && (
        <>
          <div className={cn(styles.dragHandlePlaceHolder)} />
          <FBDragHandle
            className={cn(styles.dragHandle)}
            cursor="auto"
            throttle={10}
            horizontal={true}
            initialData={emptyFunction}
            addPropsToDom={false}
            onEnd={() => {
              setDragging(false);
              setStartWidth(0);
            }}
            onStart={() => {
              setDragging(true);
              setStartWidth(column?.width ?? 200);
            }}
            onChange={(offsetX: number): void => {
              if (column) {
                updateColumnWidth(column.key, startWidth + offsetX);
              }
            }}
          >
            <div className={cn(styles.dragHandleBar, styles.hoveredDragHandle, dragging && styles.activeDragHandle)} />
          </FBDragHandle>
        </>
      )} */}
    </SimplePivotTableCell>
  );
}

export default memo(SimplePivotTableHeaderCell);
