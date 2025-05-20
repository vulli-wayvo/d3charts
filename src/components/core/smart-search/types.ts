/* Copyright (c) 2023-present Wayvo Corp. */

import type { StringKeyof } from '@/lib/core/common/ds/types/filter';
import type {
  BOOLEAN_OPS_KEY_TYPE,
  DATE_OPS_KEY_TYPE,
  NUMBER_OPS_KEY_TYPE,
  SELECT_OPS_KEY_TYPE,
  STRING_OPS_KEY_TYPE,
  YN_TF_OPS_KEY_TYPE,
} from './operators';

export interface BaseColumn<T extends object> {
  label: string;
  key: StringKeyof<T>;
}

export interface TextColumn<T extends object> extends BaseColumn<T> {
  type: 'Text';
  defaultOperator?: STRING_OPS_KEY_TYPE;
}

export interface NumberColumn<T extends object> extends BaseColumn<T> {
  type: 'Number';
  allowDecimal?: boolean;
  allowNegative?: boolean;
  defaultOperator?: NUMBER_OPS_KEY_TYPE;
}

export interface DateColumn<T extends object> extends BaseColumn<T> {
  type: 'Date';
  showTime?: boolean;
  format?: string;
  defaultOperator?: DATE_OPS_KEY_TYPE;
}

export interface BooleanColumn<T extends object> extends BaseColumn<T> {
  type: 'Boolean';
  trueLabel?: string;
  falseLabel?: string;
  defaultOperator?: BOOLEAN_OPS_KEY_TYPE;
}

export interface YNColumn<T extends object> extends BaseColumn<T> {
  type: 'YN';
  yLabel?: string;
  nLabel?: string;
  defaultOperator?: YN_TF_OPS_KEY_TYPE;
}

export interface TFColumn<T extends object> extends BaseColumn<T> {
  type: 'TF';
  tLabel?: string;
  fLabel?: string;
  defaultOperator?: YN_TF_OPS_KEY_TYPE;
}

export interface SelectColumn<T extends object, O extends object> extends BaseColumn<T> {
  type: 'Select';
  options: O[];
  getOptionLabel: (option: O) => string;
  getOptionValue: (option: O) => string;
  defaultOperator?: SELECT_OPS_KEY_TYPE;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Column<T extends object, O extends object = any> =
  | TextColumn<T>
  | NumberColumn<T>
  | DateColumn<T>
  | BooleanColumn<T>
  | YNColumn<T>
  | TFColumn<T>
  | SelectColumn<T, O>;

export type SavedSearchAction =
  | 'saved-search-activated'
  | 'search-click'
  | 'default-saved-search'
  | 'search-blur'
  | 'clear-filters';
