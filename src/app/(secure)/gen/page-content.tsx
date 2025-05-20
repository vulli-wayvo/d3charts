/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import {
  AsyncComboboxInput,
  BooleanInput,
  InputShell,
  MultiComboboxInput,
  SelectInput,
  TextInput,
} from '@/components/core/page/fields';
import PageShell from '@/components/core/page/page-shell';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useEffect, useMemo, useState } from 'react';
import { genColumns, getTableNames } from './action';
import type { State, Table } from './types';
import { isErrorResponse } from '@/lib/core/server/withDB';
import { showError, showSuccess } from '@/components/core/common/Notification';
import { canBePrimaryKey } from './utils';
import { camelCase, kebabCase, startCase } from 'lodash-es';
import generate from './generate';
import { getErrorMessage } from '@/lib/core/common/error';
import { Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { ReorderableCombobox } from '@/components/core/common/reorderable-combobox';

const moduleOptions = [
  {
    value: 'cop',
    label: 'Customer Ordering Portal',
  },
  {
    value: 'amazon',
    label: 'Amazon Portal',
  },
];

const subModuleOptions = [
  {
    value: 'config',
    label: 'Configuration',
  },
  {
    value: 'maintenance',
    label: 'Maintenance',
  },
  {
    value: 'monitoring',
    label: 'Monitoring',
  },
  {
    value: 'reporting',
    label: 'Reporting',
  },
];

const templateOptions = [
  {
    name: 'Simple',
    value: 'simple',
  },
  {
    name: 'Page Layout',
    value: 'page-layout',
    description: 'Default template',
  },
  {
    name: 'Table with Search',
    value: 'table-with-search',
    description: 'Use this template if you only need a table with search',
  },
  {
    name: 'Drill Down',
    value: 'drill-down',
    description:
      'Use this template if you need a drill down page with search, filter, pagination and a chart on the left side',
  },
];

export default function PageContent() {
  const [isGenerating, setIsGenerating] = useState(false);
  const router = useRouter();
  const [state, setState] = useState<State>({
    moduleCode: 'amazon',
    tableName: '',
    dsName: '',
    editable: false,
    template: 'drill-down',
    columns: [],
    fullPath: '',
    createPage: true,
    schemaName: '',
    pageRouteName: '',
    subModuleCode: '',
    columnOrder: [],
  });

  const { tableName, schemaName } = state;

  useEffect(() => {
    genColumns(tableName, schemaName).then((columns) => {
      if (isErrorResponse(columns)) {
        showError(columns.error);
      } else {
        setState((state) => ({ ...state, columns, columnOrder: columns.map((c) => c.name).sort() }));
      }
    });
  }, [tableName, schemaName]);

  const pkColumns = useMemo(() => {
    return state.columns
      .filter((c) => canBePrimaryKey(c.type, c.maxLength))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [state.columns]);

  return (
    <PageShell title="Code Generator">
      <Card className="mt-4 flex flex-1 flex-col overflow-hidden">
        <CardHeader className="shrink-0">
          <CardTitle>Code Generator</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 overflow-y-auto">
          <div className="grid grid-cols-3 items-start gap-4">
            <SelectInput
              label="Module"
              labelOnTop
              required
              options={moduleOptions}
              value={state.moduleCode}
              getValue={(option) => option.value}
              getLabel={(option) => option.label}
              onSelect={(value) => setState({ ...state, moduleCode: value ?? 'cop' })}
            />
            <SelectInput
              label="Sub Module"
              labelOnTop
              options={subModuleOptions}
              value={state.subModuleCode}
              getValue={(option) => option.value}
              getLabel={(option) => option.label}
              onSelect={(value) => setState({ ...state, subModuleCode: value ?? '' })}
              placeholder="Optionally select a sub module"
            />
            <AsyncComboboxInput
              label="Table Name"
              labelOnTop
              value={state.schemaName ? `${state.schemaName}.${state.tableName}` : ''}
              onSelect={(_value, option?: Table) => {
                let defaultDSName = startCase(camelCase(option?.table_name ?? '')).replace(/\s+/g, '');
                if (
                  defaultDSName.charAt(2) === defaultDSName.charAt(2).toUpperCase() ||
                  defaultDSName.charAt(3) === defaultDSName.charAt(3).toUpperCase()
                ) {
                  defaultDSName = defaultDSName.slice(0, 3).toUpperCase() + defaultDSName.slice(3);
                }

                setState({
                  ...state,
                  tableName: option?.table_name ?? '',
                  schemaName: option?.table_schema ?? '',
                  dsName: defaultDSName,
                  pageRouteName: kebabCase(option?.table_name ?? ''),
                  createPage: true,
                });
              }}
              required
              getOptions={async (filter): Promise<Table[]> => {
                const result = await getTableNames(filter);
                if (isErrorResponse(result)) {
                  showError(result.error);
                  return [] as Table[];
                }
                return result;
              }}
              getValue={(option) => `${option.table_schema}.${option.table_name}`}
              getLabel={(option) => `${option.table_schema}.${option.table_name} (${option.table_type})`}
              placeholder="Select a table"
              searchPlaceholder="Search for a table"
              minSearchLength={2}
              emptyText="No tables found... enter at least 2 characters to search"
            />
            {state.tableName && (
              <>
                <TextInput
                  label="Schema Name"
                  labelOnTop
                  value={state.schemaName}
                  onChange={(value) => setState({ ...state, schemaName: value })}
                  disabled
                />
                <MultiComboboxInput
                  label="Primary Key Columns"
                  labelOnTop
                  value={state.columns.filter((column) => column.primary).map((column) => column.name)}
                  onSelect={(value) =>
                    setState({
                      ...state,
                      columns: state.columns.map((column) => ({ ...column, primary: value.includes(column.name) })),
                    })
                  }
                  options={pkColumns}
                  getValue={(option) => option.name}
                  getLabel={(option) => option.name}
                  required
                />
                <TextInput
                  label="Data Source Name"
                  labelOnTop
                  value={state.dsName}
                  onChange={(value) => setState({ ...state, dsName: value })}
                  required
                />
                <BooleanInput
                  label="Create Page"
                  labelOnTop
                  value={state.createPage}
                  onChange={(value) => setState({ ...state, createPage: value })}
                />
              </>
            )}
            {state.tableName && state.dsName && state.createPage && (
              <>
                <BooleanInput
                  label="Editable"
                  labelOnTop
                  value={state.editable}
                  onChange={(value) => setState({ ...state, editable: value })}
                />
                <TextInput
                  label="Page Route Name"
                  labelOnTop
                  value={state.pageRouteName}
                  onChange={(value) => setState({ ...state, pageRouteName: value })}
                  required
                />
                <SelectInput
                  className="col-span-3"
                  label="Template"
                  labelOnTop
                  required
                  helpText="Select the template to use"
                  options={templateOptions}
                  value={state.template}
                  getValue={(option) => option.value}
                  getLabel={(option) => `${option.name}${option.description ? ` - ${option.description}` : ''}`}
                  onSelect={(value) => setState({ ...state, template: value ?? 'pageLayout' })}
                />
                <InputShell
                  label="Column Order"
                  labelOnTop
                  helpText="Select the columns to display in the order you want"
                  className="col-span-3"
                >
                  {({ id }) => (
                    <ReorderableCombobox
                      id={id}
                      options={state.columns.map((c) => ({
                        value: c.name,
                        label: c.name,
                      }))}
                      values={state.columnOrder}
                      onChange={(keys) => {
                        setState({ ...state, columnOrder: keys });
                      }}
                      emptyMessage="No columns found"
                      placeholder="Columns"
                      getDisplayLabel={() => {
                        return state.columnOrder.join(', ');
                      }}
                    />
                  )}
                </InputShell>
              </>
            )}
          </div>
        </CardContent>
        <CardFooter className="flex shrink-0 justify-end">
          <Button
            disabled={
              isGenerating ||
              !state.tableName ||
              !state.dsName ||
              !state.pageRouteName ||
              !state.columns.find((c) => c.primary)
            }
            onClick={async () => {
              setIsGenerating(true);
              try {
                await generate(state);
                router.push(
                  `/${state.moduleCode}${state.subModuleCode ? `/${state.subModuleCode}` : ''}/${state.pageRouteName}`,
                );
                setTimeout(() => {
                  showSuccess('Code generated successfully');
                }, 3000);
              } catch (error) {
                setIsGenerating(false);
                showError(getErrorMessage(error));
              }
            }}
          >
            {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />} Generate
          </Button>
        </CardFooter>
      </Card>
    </PageShell>
  );
}
