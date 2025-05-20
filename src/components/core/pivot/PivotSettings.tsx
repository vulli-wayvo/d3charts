/* Copyright (c) 2024-present WAYVO Corp. */

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { SettingsIcon } from 'lucide-react';
import * as React from 'react';
import { useEffect, useState, useTransition } from 'react';
import { keys } from '@/lib/core/common/isEmpty';
import { usePivotColumnsContext, usePivotSettingsContext, usePivotSettingsSetterContext } from './PivotContext';
import type { Density, PivotSetting } from './PivotTypes';
import { DENSITY_PROPS } from './PivotTypes';
import { type AggregatorNames, aggregators } from './PivotUtils';
import { ReorderableComboboxNoPopover } from '../common/reorderable-combobox';

const DIMENSIONS = 'dimensions';
const PIVOTS = 'pivots';
const METRICS = 'metrics';
const UI = 'ui';

type TTabItem = 'dimensions' | 'pivots' | 'metrics' | 'ui';

function PivotSettings<TColumnKey extends string>() {
  const columns = usePivotColumnsContext<TColumnKey>();
  const settings = usePivotSettingsContext<TColumnKey>();
  const [localSettings, setLocalSettings] = useState<PivotSetting<TColumnKey>>(settings);
  const applySettings = usePivotSettingsSetterContext<TColumnKey>();
  const [pending, startTransition] = useTransition();
  const [selectedTab, setSelectedTab] = useState<TTabItem>(DIMENSIONS);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setLocalSettings(settings);
  }, [settings]);

  const measures = columns.filter((c) => c.canBeMeasure === true);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon">
          <SettingsIcon className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="rounded-xl border-0 bg-transparent p-0" side="bottom" align="end">
        <Card className="w-[350px]">
          <CardHeader>
            <CardTitle>Pivot Settings</CardTitle>
          </CardHeader>
          <CardContent className="h-[calc(var(--radix-popover-content-available-height)-180px)] overflow-hidden">
            <Tabs
              defaultValue={selectedTab}
              className="h-full"
              onValueChange={(value) => setSelectedTab(value as TTabItem)}
            >
              <TabsList className="mb-4 grid w-full grid-cols-4">
                <TabsTrigger value={DIMENSIONS}>Rows</TabsTrigger>
                <TabsTrigger value={PIVOTS}>Columns</TabsTrigger>
                <TabsTrigger value={METRICS}>Values</TabsTrigger>
                <TabsTrigger value={UI}>UI</TabsTrigger>
              </TabsList>
              <TabsContent value={DIMENSIONS} className="flex flex-1 flex-col overflow-hidden rounded-md border">
                <ReorderableComboboxNoPopover
                  onChange={(keys) => {
                    // @ts-expect-error keys is an array of TColumnKey
                    setLocalSettings((prevSettings) => ({
                      ...prevSettings,
                      rows: keys,
                    }));
                  }}
                  options={columns
                    .filter((c) => c.canBeRow !== false)
                    .map((column) => ({
                      value: column.key,
                      label: column.label,
                    }))}
                  values={localSettings.rows}
                />
              </TabsContent>
              <TabsContent value={PIVOTS} className="flex flex-1 flex-col overflow-hidden rounded-md border">
                <ReorderableComboboxNoPopover
                  onChange={(keys) => {
                    // @ts-expect-error keys is an array of TColumnKey
                    setLocalSettings((prevSettings) => ({
                      ...prevSettings,
                      cols: keys,
                    }));
                  }}
                  options={columns
                    .filter((c) => c.canBeColumn !== false)
                    .map((column) => ({
                      value: column.key,
                      label: column.label,
                    }))}
                  values={localSettings.cols}
                />
              </TabsContent>
              <TabsContent value={METRICS} className="flex flex-1 flex-col overflow-hidden rounded-md border">
                <ReorderableComboboxNoPopover
                  onChange={(keys) => {
                    // @ts-expect-error keys is an array of TColumnKey
                    setLocalSettings((prevSettings) => ({
                      ...prevSettings,
                      values: keys,
                    }));
                  }}
                  options={columns
                    .filter((c) => c.dataType === 'Number' && c.canBeValue !== false)
                    .map((column) => ({
                      value: column.key,
                      label: column.label,
                    }))}
                  values={localSettings.values}
                />
                {measures.length > 0 && (
                  <>
                    <Label className="mb-2">Measure</Label>
                    <RadioGroup
                      defaultValue={localSettings.measure ?? 'none'}
                      onValueChange={(value) => {
                        setLocalSettings((prevSettings) => ({
                          ...prevSettings,
                          measure: value === 'none' ? undefined : (value as TColumnKey),
                        }));
                      }}
                    >
                      {measures.map((column) => (
                        <div className="flex items-center space-x-2" key={column.key}>
                          <RadioGroupItem value={column.key} id={column.key} />
                          <Label htmlFor={column.key}>{column.label}</Label>
                        </div>
                      ))}
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="none" id="none" />
                        <Label htmlFor="none">None</Label>
                      </div>
                    </RadioGroup>
                  </>
                )}
              </TabsContent>
              <TabsContent value={UI} className="flex flex-col">
                <Label className="mb-4 font-semibold">Density Preference</Label>
                <RadioGroup
                  onValueChange={(value) => {
                    setLocalSettings((prevSettings) => ({
                      ...prevSettings,
                      density: value as Density,
                    }));
                  }}
                  value={localSettings.density ?? 'default'}
                >
                  {(['default', 'roomy', 'cozy', 'compact'] as Density[]).map((density) => (
                    <div className="flex items-center space-x-2" key={density}>
                      <RadioGroupItem value={density} id={density} />
                      <Label htmlFor={density}>{DENSITY_PROPS[density].label}</Label>
                    </div>
                  ))}
                </RadioGroup>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter className="flex justify-between gap-2">
            {selectedTab === METRICS ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline">{localSettings.aggregatorName}</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                  <DropdownMenuLabel>Appearance</DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  {keys(aggregators).map((value) => (
                    <DropdownMenuCheckboxItem
                      key={value}
                      checked={localSettings.aggregatorName === value}
                      onCheckedChange={() => {
                        setLocalSettings((prevSettings) => ({
                          ...prevSettings,
                          aggregatorName: value as AggregatorNames,
                        }));
                      }}
                    >
                      {value}
                    </DropdownMenuCheckboxItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex-1" />
            )}
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                onClick={() => {
                  setOpen(false);
                  startTransition(() => {
                    applySettings(localSettings);
                  });
                }}
                disabled={pending}
              >
                Apply
              </Button>
            </div>
          </CardFooter>
        </Card>
      </PopoverContent>
      {/* <LoadingModal isShown={pending} title="Reconfiguring..." subtitle="Processing your request" /> */}
    </Popover>
  );
}

export default React.memo(PivotSettings);
