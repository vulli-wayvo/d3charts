/* eslint-disable @typescript-eslint/no-explicit-any */
import { keys } from '../../isEmpty';
import type { TreeData } from '../../types/Store';
import type { BooleanFilter } from './BooleanFilter';
import type { DateFilter } from './DateFilter';
import type { MultiDateFilter } from './MultiDateFilter';
import type { MultiNumberFilter } from './MultiNumberFilter';
import type { MultiStringFilter } from './MultiStringFilter';
import type { NumberFilter } from './NumberFilter';
import type { StringFilter } from './StringFilter';
import type { TFFilter, YNFilter } from './YNFilter';

export type StringKeyof<T> = Extract<keyof T, string>;

export type SchemaMemberValue<T> = { [P in StringKeyof<T>]?: T[P] };

export type SchemaMember<T, V> = { [P in StringKeyof<T>]?: V };

export type NewRow<T extends object> = Partial<T> & {
  _ca?: StringKeyof<T>;
  _cid?: string;
  _id?: string;
  _orig?: Partial<T>;
  _newKeys?: StringKeyof<T>[];
  _ov?: unknown;
  _status?: 'N' | 'I';
};

export type DBRow<T extends object> = T & {
  _ca?: StringKeyof<T>;
  _changedAttributes?: Partial<T>;
  _cid?: string;
  _id?: string;
  _orig?: Partial<T>;
  _newKeys?: StringKeyof<T>[];
  _ov?: unknown;
  _status: 'Q' | 'U' | 'D' | 'V' | 'E';
};

export type Row<T extends object> = NewRow<T> | DBRow<T>;

export type Combiner = 'allof' | 'anyof' | 'noneof';

export type Filters<T> = Array<FilterEntry<T>>;

export type NestedFilter<T> = {
  [name in Combiner]?: Filters<T>;
};

export type StringFilterField<T> = Partial<Record<StringKeyof<T>, StringFilter>>;

export type DateFilterField<T> = Partial<Record<StringKeyof<T>, DateFilter>>;

export type MultiDateFilterField<T> = Partial<Record<StringKeyof<T>, MultiDateFilter>>;

export type MultiStringFilterField<T> = Partial<Record<StringKeyof<T>, MultiStringFilter>>;

export type NumberFilterField<T> = Partial<Record<StringKeyof<T>, NumberFilter>>;

export type MultiNumberFilterField<T> = Partial<Record<StringKeyof<T>, MultiNumberFilter>>;

export type BooleanFilterField<T> = Partial<Record<StringKeyof<T>, BooleanFilter>>;

export type YNFilterField<T> = Partial<Record<StringKeyof<T>, YNFilter>>;

export type TFFilterField<T> = Partial<Record<StringKeyof<T>, TFFilter>>;

export type SingleFilter<T> =
  | StringFilterField<T>
  | DateFilterField<T>
  | MultiDateFilterField<T>
  | MultiStringFilterField<T>
  | NumberFilterField<T>
  | MultiNumberFilterField<T>
  | BooleanFilterField<T>
  | YNFilterField<T>
  | TFFilterField<T>;

export type FilterEntry<T> = SingleFilter<T> | NestedFilter<T>;

export function isSingleFilter<T>(value: FilterEntry<T>): value is SingleFilter<T> {
  const v = value as NestedFilter<T>;
  return !(v.allof || v.anyof || v.noneof);
}

export function isNestedFilter<T>(value: FilterEntry<T>): value is NestedFilter<T> {
  const v = value as NestedFilter<T>;
  return !!v.allof || !!v.anyof || !!v.noneof;
}

export const COMBINERS: Combiner[] = ['allof', 'anyof', 'noneof'];

export function isCombiner<T>(value: StringKeyof<T>): value is StringKeyof<T> {
  return COMBINERS.includes(value as Combiner);
}

export type AggregateFunction = 'Avg' | 'Count' | 'DistinctCount' | 'Max' | 'Min' | 'Sum';

export type Aggregate<T> = {
  func: AggregateFunction;
  code: StringKeyof<T>;
  intoCode: StringKeyof<T>;
};

export interface TreeOptions<T extends object> {
  parentAttribute: StringKeyof<T>;
  childAttribute: StringKeyof<T>;
  lazyLoad?: boolean;
}

export type Query<T extends object> = {
  aggregate?: Array<Aggregate<T>>;
  data?: SchemaMemberValue<T>;
  fetchDistinct?: boolean;
  filter?: Filters<T>;
  groupBy?: StringKeyof<T>[];
  limit?: number;
  offset?: number;
  params?: SchemaMemberValue<T>;
  projection?: SchemaMember<T, number>;
  select?: StringKeyof<T>[];
  sort?: SchemaMember<T, number>;
  countOnly?: boolean;
  fullSQL?: string;
  whereClause?: string;
  whereClauseParamList?: any[];
  subSQL?: string;
  subSQLParamList?: any[];
  orderBy?: string;
  parentRow?: T & TreeData;
  treeOptions?: TreeOptions<T>;
};

export type DateFilterOperators =
  | 'on'
  | 'noton'
  | 'empty'
  | 'notempty'
  | 'after'
  | 'before'
  | 'beforetime'
  | 'onorafter'
  | 'onorbefore'
  | 'today'
  | 'yesterday'
  | 'last7days'
  | 'last14days'
  | 'last28days'
  | 'thisweek'
  | 'thismonth'
  | 'thisquarter'
  | 'thisyear';

const dateFilterOperators: DateFilterOperators[] = [
  'on',
  'noton',
  'empty',
  'notempty',
  'after',
  'before',
  'beforetime',
  'onorafter',
  'onorbefore',
  'today',
  'yesterday',
  'last7days',
  'last14days',
  'last28days',
  'thisweek',
  'thismonth',
  'thisquarter',
  'thisyear',
];

const stringFilterOperators: StringFilterOperators[] = ['is', 'not', 'empty', 'notempty', 'nct', 'like', 'sw', 'ew'];

const booleanFilterOperators: BooleanFilterOperators[] = ['istrue', 'empty', 'notempty'];

const ynFilterOperators: YNFilterOperators[] = ['is', 'empty', 'notempty'];

const numberFilterOperators: NumberFilterOperators[] = [
  'eq',
  'is',
  'ne',
  'not',
  'gt',
  'gte',
  'lt',
  'lte',
  'null',
  'notnull',
];

const multiStringFilterOperators: MultiStringFilterOperators[] = ['hasall', 'hasany', 'notany', 'in', 'nin'];

const multiNumberFilterOperators: MultiNumberFilterOperators[] = ['bn', 'in', 'nin'];

const multiDateFilterOperators: MultiDateFilterOperators[] = ['bn'];

export function isDateFilterOperator(value: string): value is DateFilterOperators {
  return dateFilterOperators.includes(value as DateFilterOperators);
}

export function isStringFilterOperator(value: string): value is StringFilterOperators {
  return stringFilterOperators.includes(value as StringFilterOperators);
}

export function isBooleanFilterOperator(value: string): value is BooleanFilterOperators {
  return booleanFilterOperators.includes(value as BooleanFilterOperators);
}

export function isYNFilterOperator(value: string): value is YNFilterOperators {
  return ynFilterOperators.includes(value as YNFilterOperators);
}

export function isTFFilterOperator(value: string): value is TFFilterOperators {
  return ynFilterOperators.includes(value as TFFilterOperators);
}

export function isNumberFilterOperator(value: string): value is NumberFilterOperators {
  return numberFilterOperators.includes(value as NumberFilterOperators);
}

export function isMultiStringFilterOperator(value: string): value is MultiStringFilterOperators {
  return multiStringFilterOperators.includes(value as MultiStringFilterOperators);
}

export function isMultiNumberFilterOperator(value: string): value is MultiNumberFilterOperators {
  return multiNumberFilterOperators.includes(value as MultiNumberFilterOperators);
}

export function isMultiDateFilterOperator(value: string): value is MultiDateFilterOperators {
  return multiDateFilterOperators.includes(value as MultiDateFilterOperators);
}

export type MultiStringFilterOperators = 'hasall' | 'hasany' | 'notany' | 'in' | 'nin';

export type StringFilterOperators = 'is' | 'not' | 'empty' | 'notempty' | 'nct' | 'like' | 'sw' | 'ew';

export type BooleanFilterOperators = 'istrue' | 'empty' | 'notempty';

export type YNFilterOperators = 'is' | 'empty' | 'notempty';

export type TFFilterOperators = YNFilterOperators;

export type NumberFilterOperators = 'eq' | 'is' | 'ne' | 'not' | 'gt' | 'gte' | 'lt' | 'lte' | 'null' | 'notnull';

export type MultiNumberFilterOperators = 'bn' | 'in' | 'nin';
export type MultiDateFilterOperators = 'bn';

export type AllOperators =
  | DateFilterOperators
  | MultiStringFilterOperators
  | StringFilterOperators
  | BooleanFilterOperators
  | NumberFilterOperators
  | MultiNumberFilterOperators
  | MultiDateFilterOperators
  | YNFilterOperators
  | TFFilterOperators;

export function splitFilter<T>(f?: FilterEntry<T> | null): {
  attributeCode: StringKeyof<T>;
  operator: AllOperators;
  value: any;
} {
  if (!f) return { attributeCode: '' as StringKeyof<T>, operator: '' as AllOperators, value: '' };
  const attributeCode = keys(f)[0];
  const filter = f[attributeCode];
  // @ts-expect-error ignoreCase is optional
  const { ignoreCase, ...rest } = filter;
  const operator = keys(rest)[0];
  const value = rest[operator];
  return { attributeCode, operator: operator as AllOperators, value };
}
