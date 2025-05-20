/* Copyright (c) 2023-present Wayvo Corp. */

import { useMemo, useState, type Ref } from 'react';
import { Combobox } from '../combobox';
import type { Path } from '../mutX/ImmutableTypes';
import type { SelectColumn } from './types';
import assert from '../utils/assert';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

export interface Props<T extends object> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  column: SelectColumn<T, any>;
  ref: Ref<HTMLInputElement>;
  operator: string;
  onChange: (val: string[], done?: boolean) => void;
  value: string[];
  doNotFocusOnMount?: boolean;
  className?: string;
  path: Path;
}

export function MultiSelectInput<T extends object>(props: Props<T>) {
  const [expanded, setExpanded] = useState(false);

  const values = useMemo(() => {
    assert(Array.isArray(props.value), "MultiTextInput's value must be an array");
    if (props.value.length && !expanded) {
      return [props.value[0]];
    } else {
      return props.value;
    }
  }, [expanded, props.value]);

  return (
    <div className="flex flex-1 flex-wrap items-center gap-1 divide-x bg-paper pl-1">
      {values.map((val, index) => (
        <div
          // biome-ignore lint/suspicious/noArrayIndexKey: index is ok here
          key={index}
          className="flex max-h-[24px] items-center rounded-full border bg-default pl-1"
          data-testid="multi-select-value"
        >
          {val}
          <Button
            className="h-6 w-6"
            onClick={(e) => {
              e.stopPropagation();
              const val = [...props.value];
              val.splice(index, 1);
              props.onChange(val);
            }}
            variant="ghost"
            size="icon"
            data-testid="multi-select-remove-value"
          >
            <X />
          </Button>
        </div>
      ))}
      {props.value.length > 1 && !expanded && (
        <Button
          className="h-6 w-6"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(true);
          }}
          data-tip="Show all"
          variant="ghost"
          size="icon"
          data-testid="multi-select-show-all"
        >
          +{props.value.length - 1}
        </Button>
      )}
      <Combobox
        dataTestId="multi-select-input"
        options={props.column.options.filter((option) => !props.value.includes(option.code))}
        getValue={props.column.getOptionValue}
        getLabel={props.column.getOptionLabel}
        onSelect={(item) => props.onChange(item ? [...props.value, item] : props.value, false)}
        className="border-none"
      />
    </div>
  );
}
