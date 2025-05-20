/* Copyright (c) 2023-present Wayvo Corp. */

import { type RefObject, useState } from 'react';
import { Combobox } from '../combobox';
import type { Path } from '../mutX/ImmutableTypes';
import type { SelectColumn } from './types';

export interface Props<T extends object> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  column: SelectColumn<T, any>;
  operator: string;
  onChange: (val?: string, done?: boolean) => void;
  value: string;
  doNotFocusOnMount?: boolean;
  className?: string;
  path: Path;
  ref: RefObject<HTMLInputElement | null>;
}

export function SelectInput<T extends object>(props: Props<T>) {
  const [open, setOpen] = useState(false);

  if (!props.ref.current) {
    props.ref.current = {
      focus: () => {
        setOpen(true);
      },
    } as HTMLInputElement;
  }

  return (
    <Combobox
      // ref={props.ref}
      options={props.column.options}
      getValue={props.column.getOptionValue}
      getLabel={props.column.getOptionLabel}
      onSelect={(item) => props.onChange(item, true)}
      value={props.value}
      className="border-none"
      open={open}
      onOpenChange={setOpen}
      dataTestId="select-input"
    />
  );
}
