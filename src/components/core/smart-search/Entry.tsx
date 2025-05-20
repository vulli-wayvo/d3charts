/* Copyright (c) 2023-present Wayvo Corp. */

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { type FilterEntry, isNestedFilter } from '@/lib/core/common/ds/types/filter';
import type { StringFilter } from '@/lib/core/common/ds/types/StringFilter';
import { EMPTY_ARRAY, keys } from '@/lib/core/common/isEmpty';
import { CaseSensitive, X } from 'lucide-react';
import { memo, type MouseEventHandler, useMemo } from 'react';
import useWhyDidYouUpdate from '../hooks/useWhyDidYouUpdate';
import type { Path } from '../mutX/ImmutableTypes';
import { useSmartSearchColumns, useSmartSearchDispatcher } from './context';
import NestedEntry from './NestedEntry';
import { getOptionsForType, hasEditor } from './operators';
import type { Column, SelectColumn } from './types';

export type Props<T extends object> = {
  filter: FilterEntry<T>;
  index: number;
  path: Path;
  readOnly?: boolean;
  stickyFilters?: (keyof T)[];
};

function DisplaySelectValue<T extends object, O extends object>(props: {
  value: string | string[];
  column: SelectColumn<T, O>;
}) {
  const displayValue = useMemo(() => {
    const { options, getOptionLabel, getOptionValue } = props.column;
    const val = props.value;
    if (Array.isArray(val)) {
      return val
        .map((v) => {
          const option = options.find((o) => getOptionValue(o) === v);
          return option ? getOptionLabel(option) : v;
        })
        .join(', ');
    }
    const option = options.find((o) => getOptionValue(o) === val);
    return option ? getOptionLabel(option) : val;
  }, [props.column, props.value]);

  return <>{displayValue}</>;
}

function DisplayValue<T extends object, O extends object>(props: {
  value: string | string[];
  column: Column<T, O>;
  onClick?: MouseEventHandler<HTMLDivElement> | undefined;
  dataTestId?: string;
}) {
  return (
    <div
      role="button"
      tabIndex={0}
      className={cn('val max-w-[160px] flex-shrink overflow-hidden overflow-ellipsis px-2', {
        'cursor-pointer': props.onClick,
      })}
      onClick={props.onClick}
      data-testid={props.dataTestId}
    >
      {props.column.type !== 'Select' ? (
        Array.isArray(props.value) ? (
          (props.value as string[]).join(', ')
        ) : (
          props.value
        )
      ) : (
        <DisplaySelectValue {...props} column={props.column as SelectColumn<T, O>} />
      )}
    </div>
  );
}

function Entry<T extends object, O extends object>(props: Props<T>) {
  const { readOnly: ro, filter, index, stickyFilters } = props;
  useWhyDidYouUpdate('Entry', props);
  const dispatch = useSmartSearchDispatcher();
  const columns = useSmartSearchColumns<T, O>();

  const attributeCode = useMemo(() => {
    const [key] = keys(filter);
    return key;
  }, [filter]);
  const readOnly = ro || stickyFilters?.includes(attributeCode as keyof T);

  const column = useMemo((): Column<T, O> | undefined => {
    return columns.find((c) => c.key === attributeCode);
  }, [columns, attributeCode]);

  const operatorOptions = useMemo(() => {
    if (!column) return EMPTY_ARRAY;
    return getOptionsForType(column.type);
  }, [column]);

  const operator = useMemo(() => {
    if (!column) return '';
    if (['allof', 'anyof', 'noneof'].includes(attributeCode)) return '';
    const [key] = keys((filter[attributeCode] as StringFilter) ?? {});
    return key;
  }, [column, attributeCode, filter]);

  const displayValue = useMemo(() => {
    if (!column) return undefined;
    if (isNestedFilter(filter)) return undefined;
    const obj = filter[column.key];
    if (!obj) return undefined;
    const [key] = keys(obj);
    // @ts-expect-error - key is valid
    let val = key ? obj[key] : undefined;
    if (val && column.type === 'Date') {
      if (Array.isArray(val)) {
        val = val.map((v) => new Date(v).toLocaleDateString());
      } else {
        val = new Date(val).toLocaleDateString();
      }
    }
    if (key === 'bn' && Array.isArray(val)) {
      return val.join(' & ');
    }
    if (val && column.type === 'YN') {
      val = val === 'Y' ? 'Checked' : 'Unchecked';
    }
    if (val && column.type === 'TF') {
      val = val === 'T' ? 'Checked' : 'Unchecked';
    }
    if (typeof val === 'boolean' && column.type === 'Boolean') {
      val = val ? 'True' : 'False';
    }
    return val;
  }, [column, filter]);

  const operatorLabel = useMemo(() => {
    if (!operator) return '';
    const ops = operatorOptions;
    const option = ops.find((o) => o.value === operator);
    return option ? option.label : '';
  }, [operator, operatorOptions]);

  const columnLabel = useMemo(() => {
    if (!column) return 'Choose an attribute';
    return column.label;
  }, [column]);

  const path = useMemo(() => {
    if (['allof', 'anyof', 'noneof'].includes(attributeCode)) {
      return [...props.path, index, attributeCode];
    }
    return [...props.path, index];
  }, [props.path, index, attributeCode]);

  return ['allof', 'anyof', 'noneof'].includes(attributeCode) ? (
    <NestedEntry readOnly={readOnly} path={path} stickyFilters={stickyFilters} />
  ) : (
    column && (
      <div
        role="button"
        tabIndex={0}
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          e.preventDefault();
          if (!readOnly) dispatch({ type: 'editPath', path });
        }}
        className={cn(
          'entry flex max-w-full select-none items-center divide-x overflow-hidden whitespace-nowrap rounded-full border bg-default text-sm',
          { 'cursor-default': readOnly },
        )}
        style={{ height: '30px' }}
      >
        <div
          role="button"
          tabIndex={0}
          className={cn('attr flex-grow-0 px-2', !readOnly && 'cursor-pointer')}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            if (readOnly) return;
            dispatch({ type: 'editPath', path, editSection: 'field' });
          }}
          data-testid={`field-${path.join('-')}`}
        >
          {columnLabel}
        </div>
        <div
          role="button"
          tabIndex={0}
          className={cn('op flex flex-grow-0 items-center gap-2 px-2', !readOnly && 'cursor-pointer')}
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            if (readOnly) return;
            dispatch({ type: 'editPath', path, editSection: 'operator' });
          }}
          data-testid={`operator-${path.join('-')}`}
        >
          {props.filter[attributeCode] &&
            'ignoreCase' in props.filter[attributeCode] &&
            props.filter[attributeCode].ignoreCase && (
              <CaseSensitive className="h-4 w-4 text-blue-600" data-tip="Ignore Case" />
            )}
          {operatorLabel}
        </div>
        {hasEditor(operator) && (
          <DisplayValue
            dataTestId={`value-${path.join('-')}`}
            value={displayValue}
            column={column}
            onClick={
              !readOnly
                ? (e) => {
                    e.stopPropagation();
                    e.preventDefault();
                    dispatch({ type: 'editPath', path, editSection: 'value' });
                  }
                : undefined
            }
          />
        )}
        {!readOnly && (
          <Button
            data-testid={`remove-filter-${path.join('-')}`}
            onClick={(e) => {
              e.stopPropagation();
              dispatch({ type: 'removeFilter', path });
            }}
            className="shrink-0"
            variant="ghost"
            size="icon"
          >
            <X />
          </Button>
        )}
      </div>
    )
  );
}

export default memo(Entry) as <T extends object>(props: Props<T>) => React.ReactNode;
