/* Copyright (c) 2023-present Wayvo Corp. */

import {
  ArrowLeftToLine,
  ArrowRightToLine,
  ArrowUp,
  Battery,
  BatteryFull,
  Calendar1,
  CalendarDays,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  CircleMinus,
  CirclePlus,
  ClipboardList,
  ClipboardX,
  Equal,
  EqualNot,
  ListChecks,
  ListTodo,
  type LucideProps,
  Tally5,
} from 'lucide-react';

import type { Column } from './types';
import { keys } from '@/lib/core/common/isEmpty';
import type { ColumnType } from '../common/types';

const BOOLEAN_OPS = {
  istrue: 'is',
  empty: 'is empty',
  notempty: 'is not empty',
};

const YN_TF_OPS = {
  is: 'is',
  empty: 'is empty',
  notempty: 'is not empty',
};

const STRING_OPS = {
  is: 'is',
  not: 'is not',
  empty: 'is empty',
  notempty: 'is not empty',
  nct: 'does not contain',
  like: 'contains',
  sw: 'starts with',
  ew: 'ends with',
};

const MULTIPLE_STRING_OPS = {
  hasall: 'has all the words',
  hasany: 'has any of the words',
  notany: 'does not have any of the words',
  in: 'is in',
  nin: 'is not in',
};

export const CASE_SENSITIVE_OPS = ['like', 'sw', 'ew', 'nct', 'is', 'not', 'hasall', 'hasany', 'notany', 'in', 'nin'];

const NUMBER_OPS = {
  eq: 'equals',
  ne: 'not equals',
  null: 'is empty',
  notnull: 'is not empty',
  gt: 'greater than',
  gte: 'greater than or equal to',
  lt: 'less than',
  lte: 'less than or equal to',
};

const MULTIPLE_NUMBER_OPS = {
  bn: 'is between',
  in: 'is in',
  nin: 'is not in',
};

const DATE_OPS = {
  on: 'is on',
  noton: 'is not on',
  empty: 'is empty',
  notempty: 'is not empty',
  after: 'is after',
  before: 'is before',
  onorafter: 'is on or after',
  onorbefore: 'is on or before',
  today: 'is today',
  yesterday: 'is yesterday',
  last7days: 'since last 7 days',
  last14days: 'since last 14 days',
  last28days: 'since last 28 days',
  thisweek: 'is this week',
  thismonth: 'is this month',
  thisquarter: 'is this quarter',
  thisyear: 'is this year',
};

const MULTIPLE_DATE_OPS = {
  bn: 'is between',
};

const SELECT_OPS = {
  is: 'is',
  not: 'is not',
  empty: 'is empty',
  notempty: 'is not empty',
};

const MULTIPLE_SELECT_OPS = {
  in: 'is in',
  nin: 'is not in',
};

type BOOLEAN_OPS_KEY_TYPE = keyof typeof BOOLEAN_OPS;
type DATE_OPS_KEY_TYPE = keyof typeof DATE_OPS | keyof typeof MULTIPLE_DATE_OPS;
type NUMBER_OPS_KEY_TYPE = keyof typeof NUMBER_OPS | keyof typeof MULTIPLE_NUMBER_OPS;
type SELECT_OPS_KEY_TYPE = keyof typeof SELECT_OPS | keyof typeof MULTIPLE_SELECT_OPS;
type STRING_OPS_KEY_TYPE = keyof typeof STRING_OPS | keyof typeof MULTIPLE_STRING_OPS;
type YN_TF_OPS_KEY_TYPE = keyof typeof YN_TF_OPS;

type OPS_KEY_TYPE =
  | BOOLEAN_OPS_KEY_TYPE
  | DATE_OPS_KEY_TYPE
  | NUMBER_OPS_KEY_TYPE
  | SELECT_OPS_KEY_TYPE
  | STRING_OPS_KEY_TYPE
  | YN_TF_OPS_KEY_TYPE;

const OPS_ICONS: Record<
  OPS_KEY_TYPE,
  React.ForwardRefExoticComponent<Omit<LucideProps, 'ref'> & React.RefAttributes<SVGSVGElement>>
> = {
  is: Equal,
  not: EqualNot,
  empty: Battery,
  notempty: BatteryFull,
  nct: CircleMinus,
  like: CirclePlus,
  sw: ArrowLeftToLine,
  ew: ArrowRightToLine,
  hasall: ListChecks,
  hasany: ListTodo,
  notany: Tally5,
  in: ClipboardList,
  nin: ClipboardX,
  eq: Equal,
  ne: EqualNot,
  null: Battery,
  notnull: BatteryFull,
  gt: ChevronRight,
  gte: ChevronRight,
  lt: ChevronLeft,
  lte: ChevronLeft,
  bn: ArrowUp,
  on: Equal,
  noton: EqualNot,
  after: ChevronRight,
  before: ChevronLeft,
  onorafter: ChevronRight,
  onorbefore: ChevronLeft,
  today: Calendar1,
  yesterday: Calendar1,
  last7days: CalendarRange,
  last14days: CalendarDays,
  last28days: CalendarDays,
  thisweek: CalendarRange,
  thismonth: CalendarDays,
  thisquarter: CalendarDays,
  thisyear: CalendarDays,
  istrue: Equal,
};

export interface Option {
  label: string;
  value: string;
}

const isMultiOperator = (op: string) => {
  return op in MULTIPLE_STRING_OPS || op in MULTIPLE_NUMBER_OPS || op in MULTIPLE_DATE_OPS || op in MULTIPLE_SELECT_OPS;
};

const BOOLEAN_OPTIONS = keys(BOOLEAN_OPS).reduce((acc, key) => {
  acc.push({ label: BOOLEAN_OPS[key], value: key });
  return acc;
}, [] as Option[]);

const YN_TF_OPTIONS = keys(YN_TF_OPS).reduce((acc, key) => {
  acc.push({ label: YN_TF_OPS[key], value: key });
  return acc;
}, [] as Option[]);

const STRING_OPTIONS: Option[] = [];

keys(STRING_OPS).reduce((acc, key) => {
  acc.push({ label: STRING_OPS[key], value: key });
  return acc;
}, STRING_OPTIONS);

keys(MULTIPLE_STRING_OPS).reduce((acc, key) => {
  acc.push({ label: MULTIPLE_STRING_OPS[key], value: key });
  return acc;
}, STRING_OPTIONS);

const NUMBER_OPTIONS: Option[] = [];

keys(NUMBER_OPS).reduce((acc, key) => {
  acc.push({ label: NUMBER_OPS[key], value: key });
  return acc;
}, NUMBER_OPTIONS);

keys(MULTIPLE_NUMBER_OPS).reduce((acc, key) => {
  acc.push({ label: MULTIPLE_NUMBER_OPS[key], value: key });
  return acc;
}, NUMBER_OPTIONS);

const DATE_OPTIONS: Option[] = [];

keys(DATE_OPS).reduce((acc, key) => {
  acc.push({ label: DATE_OPS[key], value: key });
  return acc;
}, DATE_OPTIONS);

keys(MULTIPLE_DATE_OPS).reduce((acc, key) => {
  acc.push({ label: MULTIPLE_DATE_OPS[key], value: key });
  return acc;
}, DATE_OPTIONS);

const SELECT_OPTIONS: Option[] = [];

keys(SELECT_OPS).reduce((acc, key) => {
  acc.push({ label: SELECT_OPS[key], value: key });
  return acc;
}, SELECT_OPTIONS);

keys(MULTIPLE_SELECT_OPS).reduce((acc, key) => {
  acc.push({ label: MULTIPLE_SELECT_OPS[key], value: key });
  return acc;
}, SELECT_OPTIONS);

function getOptionsForType(type: ColumnType) {
  if ((['Select'] as ColumnType[]).includes(type)) {
    return SELECT_OPTIONS;
  }
  switch (type) {
    case 'Boolean':
      return BOOLEAN_OPTIONS;
    case 'Date':
      return DATE_OPTIONS;
    case 'Number':
      return NUMBER_OPTIONS;
    case 'YN':
    case 'TF':
      return YN_TF_OPTIONS;
    default:
      return STRING_OPTIONS;
  }
}

export function showMatchCaseIcon(type: ColumnType, op: string) {
  if ((['Select'] as ColumnType[]).includes(type)) {
    return false;
  }
  switch (type) {
    case 'Boolean':
    case 'Date':
    case 'Number':
    case 'YN':
    case 'TF':
      return false;
    default:
      return !['empty', 'notempty'].includes(op);
  }
}

function getDefaultOperatorForType(type: ColumnType) {
  if ((['Select'] as ColumnType[]).includes(type)) {
    return 'is';
  }
  switch (type) {
    case 'Date':
      return 'on';
    case 'Number':
      return 'eq';
    default:
      return 'is';
  }
}

function getDefaultValue(type: ColumnType) {
  switch (type) {
    case 'Boolean':
      return true;
    case 'Date': {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      return date.toISOString();
    }
    case 'Number':
      return undefined;
    case 'YN':
      return 'Y';
    case 'TF':
      return 'T';
    default:
      return '';
  }
}

function hasEditor(operator: string) {
  return ![
    'today',
    'yesterday',
    'thisweek',
    'thismonth',
    'thisquarter',
    'thisyear',
    'last7days',
    'last14days',
    'last28days',
    'empty',
    'notempty',
    'null',
    'notnull',
  ].includes(operator);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function getDefaultOperator(a: Column<any, any>) {
  let op = a.defaultOperator;
  if (!op) {
    op = getDefaultOperatorForType(a.type);
  }
  return op;
}

export type {
  BOOLEAN_OPS_KEY_TYPE,
  DATE_OPS_KEY_TYPE,
  NUMBER_OPS_KEY_TYPE,
  OPS_KEY_TYPE,
  SELECT_OPS_KEY_TYPE,
  STRING_OPS_KEY_TYPE,
  YN_TF_OPS_KEY_TYPE,
};

export {
  BOOLEAN_OPS,
  BOOLEAN_OPTIONS,
  DATE_OPS,
  DATE_OPTIONS,
  getDefaultOperator,
  getDefaultOperatorForType,
  getDefaultValue,
  getOptionsForType,
  hasEditor,
  isMultiOperator,
  MULTIPLE_DATE_OPS,
  MULTIPLE_NUMBER_OPS,
  MULTIPLE_SELECT_OPS,
  MULTIPLE_STRING_OPS,
  NUMBER_OPS,
  NUMBER_OPTIONS,
  OPS_ICONS,
  SELECT_OPS,
  SELECT_OPTIONS,
  STRING_OPS,
  STRING_OPTIONS,
  YN_TF_OPS,
  YN_TF_OPTIONS,
};
