/* Copyright (c) 2024-present WAYVO Corp. */

/* eslint-disable @typescript-eslint/no-explicit-any */
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { List } from 'immutable';
import { AlertCircle } from 'lucide-react';
import * as React from 'react';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useLatest } from '../hooks/useLatest';
import ErrorBoundary from '../utils/ErrorBoundary';
import { PivotColumnCollapseTreeContextProvider } from './PivotColumnCollapseTreeContext';
import type { PivotData } from './PivotData';
import { PivotRowCollapseTreeContextProvider } from './PivotRowCollapseTreeContext';
import { INITIAL_STATE } from './PivotStateUtils';
import type { DispatchFn, Filter, PivotColumn, PivotSetting, PivotState } from './PivotTypes';
import usePivotReducer from './usePivotReducer';
import { emptyFunction } from '@/lib/core/common/isEmpty';
import stableStringify from 'fast-json-stable-stringify';

const PivotSettingsContext = createContext<PivotSetting<string>>({
  aggregatorName: 'Sum',
  cols: [],
  rows: [],
  values: [],
  density: 'default',
});

const PivotSettingsSetterContext = createContext<any>(emptyFunction);

export function usePivotSettingsContext<TColumnKey extends string>(): PivotSetting<TColumnKey> {
  return useContext(PivotSettingsContext) as PivotSetting<TColumnKey>;
}

export function usePivotSettingsSetterContext<TColumnKey extends string>(): React.Dispatch<
  React.SetStateAction<PivotSetting<TColumnKey>>
> {
  return useContext(PivotSettingsSetterContext) as React.Dispatch<React.SetStateAction<PivotSetting<TColumnKey>>>;
}

const PivotColumnsContext = createContext<ReadonlyArray<PivotColumn<string>>>([]);

export function usePivotColumnsContext<TColumnKey extends string>(): ReadonlyArray<PivotColumn<TColumnKey>> {
  return useContext(PivotColumnsContext) as ReadonlyArray<PivotColumn<TColumnKey>>;
}

const PivotUpdateColumnWidthContext = createContext<any>(emptyFunction);

export function usePivotUpdateColumnWidthContext<TColumnKey extends string>(): (
  columnKey: TColumnKey,
  newWidth: number,
) => void {
  return useContext(PivotUpdateColumnWidthContext) as (columnKey: TColumnKey, newWidth: number) => void;
}

const PivotDataContext = createContext<any>(null);

const PivotStateContext = createContext<any>(INITIAL_STATE());

export function usePivotState<TColumnKey extends string, TItem>(): PivotState<TColumnKey, TItem> {
  return useContext(PivotStateContext) as PivotState<TColumnKey, TItem>;
}

const PivotHeaderContext = createContext<any>([]);

export function usePivotHeader(): ReadonlyArray<ReadonlyArray<string>> {
  return useContext<ReadonlyArray<ReadonlyArray<string>>>(PivotHeaderContext);
}

const PivotRowsContext = createContext<ReadonlyArray<ReadonlyArray<string | Array<string>>>>([]);

export function usePivotRows(): ReadonlyArray<ReadonlyArray<string | Array<string>>> {
  return useContext<ReadonlyArray<ReadonlyArray<string | Array<string>>>>(PivotRowsContext);
}

const PivotDraftPowerSearchFiltersContext = createContext<List<Filter>>(List());

export function usePivotDraftPowerSearchFilters(): List<Filter> {
  return useContext(PivotDraftPowerSearchFiltersContext);
}

const PivotStateGetterContext = createContext<any>(() => INITIAL_STATE());

export function usePivotStateGetter<TColumnKey extends string, TItem>(): () => PivotState<TColumnKey, TItem> {
  return useContext(PivotStateGetterContext) as () => PivotState<TColumnKey, TItem>;
}

export function usePivotDataContext<TColumnKey extends string, TItem>(): PivotData<TColumnKey, TItem> {
  return useContext(PivotDataContext) as PivotData<TColumnKey, TItem>;
}

const PivotDataDispatcherContext = createContext<any>(emptyFunction);

export function usePivotDispatcher<TColumnKey extends string, TItem>(): DispatchFn<TColumnKey, TItem> {
  return useContext(PivotDataDispatcherContext) as DispatchFn<TColumnKey, TItem>;
}

export function PivotContextProvider<TColumnKey extends string, TItem>({
  children,
  columns,
  initialSettings,
  onSettingsChange,
}: {
  children: React.ReactNode;
  columns: ReadonlyArray<PivotColumn<TColumnKey>>;
  initialSettings: PivotSetting<TColumnKey>;
  onSettingsChange?: (settings: PivotSetting<TColumnKey>) => void;
}) {
  const [state, dispatch] = usePivotReducer<TColumnKey, TItem>();
  const [settings, setSettings] = useState<PivotSetting<TColumnKey>>(initialSettings);

  const stateRef = useLatest<PivotState<TColumnKey, TItem>>(state);
  const onSettingChangeRef = useLatest<((settings: PivotSetting<TColumnKey>) => void) | undefined>(onSettingsChange);

  const latestSettings = useLatest(initialSettings);
  useEffect(() => {
    if (stableStringify(settings) !== stableStringify(latestSettings.current)) {
      onSettingChangeRef.current?.(settings);
    }
  }, [onSettingChangeRef, settings, latestSettings]);

  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings]);

  const [_columns, setColumns] = useState<ReadonlyArray<PivotColumn<TColumnKey>>>(columns);

  useEffect(() => {
    setColumns(columns);
  }, [columns]);

  const updateColumnWidth = useCallback((key: TColumnKey, newWidth: number) => {
    setColumns((cols) => {
      return cols.map((c) => {
        if (c.key === key) {
          return { ...c, width: newWidth };
        }
        return c;
      });
    });
  }, []);

  const getState = useCallback(() => {
    return stateRef.current;
  }, [stateRef]);

  return (
    <PivotSettingsSetterContext value={setSettings}>
      <PivotDataDispatcherContext value={dispatch}>
        <PivotColumnsContext value={_columns}>
          <PivotUpdateColumnWidthContext value={updateColumnWidth}>
            <PivotSettingsContext value={settings}>
              <PivotDataContext value={state.pivot}>
                <PivotRowCollapseTreeContextProvider totalRows={state.totalRows} tree={state.rowTree}>
                  <PivotColumnCollapseTreeContextProvider totalColumns={state.totalColumns} tree={state.columnTree}>
                    <PivotStateGetterContext value={getState}>
                      <PivotStateContext value={state}>
                        <PivotHeaderContext value={state.header}>
                          <PivotRowsContext value={state.rows}>
                            <PivotDraftPowerSearchFiltersContext value={state.draftPowerSearchFilters}>
                              <ErrorBoundary
                                fallback={(error) => {
                                  return (
                                    <Alert variant="destructive">
                                      <AlertCircle className="h-4 w-4" />
                                      <AlertTitle>Unexpected Error!</AlertTitle>
                                      <AlertDescription>{error.message}</AlertDescription>
                                    </Alert>
                                  );
                                }}
                              >
                                {children}
                              </ErrorBoundary>
                            </PivotDraftPowerSearchFiltersContext>
                          </PivotRowsContext>
                        </PivotHeaderContext>
                      </PivotStateContext>
                    </PivotStateGetterContext>
                  </PivotColumnCollapseTreeContextProvider>
                </PivotRowCollapseTreeContextProvider>
              </PivotDataContext>
            </PivotSettingsContext>
          </PivotUpdateColumnWidthContext>
        </PivotColumnsContext>
      </PivotDataDispatcherContext>
    </PivotSettingsSetterContext>
  );
}
