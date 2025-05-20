import type { AllOperators, SingleFilter, StringKeyof } from './filter';
import type { AttributeType } from './AttributeType';
import type { Attribute } from './Attribute';
import type { DataSource } from './DataSource';
import { keys } from '@/lib/core/common/isEmpty';

export function isNumberType(dataType: AttributeType): dataType is 'Number' {
  switch (dataType) {
    case 'Number': {
      return true;
    }
    default:
      return false;
  }
}

export function isStringType(dataType: AttributeType): dataType is 'Text' {
  switch (dataType) {
    case 'Text': {
      return true;
    }
    default:
      return false;
  }
}

export function isDateType(dataType: AttributeType): dataType is 'Date' {
  switch (dataType) {
    case 'Date': {
      return true;
    }
    default:
      return false;
  }
}

export function isJSONType(dataType: AttributeType): dataType is 'JSON' {
  switch (dataType) {
    case 'JSON': {
      return true;
    }
    default:
      return false;
  }
}

export function isBooleanType(dataType: AttributeType): dataType is 'Boolean' {
  switch (dataType) {
    case 'Boolean': {
      return true;
    }
    default:
      return false;
  }
}

export function isYNType(dataType: AttributeType): dataType is 'YN' {
  switch (dataType) {
    case 'YN': {
      return true;
    }
    default:
      return false;
  }
}

export function isTFType(dataType: AttributeType): dataType is 'TF' {
  switch (dataType) {
    case 'TF': {
      return true;
    }
    default:
      return false;
  }
}

export type UnwrappedFilter<
  T extends object,
  Op extends AllOperators,
  V extends string | number | string[] | number[] | boolean,
> = {
  key: StringKeyof<T>;
  op: Op;
  value: V;
  attribute: Attribute<T>;
  ignoreCase?: boolean;
};

export function unwrapFilter<
  T extends object,
  Op extends AllOperators,
  V extends string | number | string[] | number[] | boolean,
>(dataSource: DataSource<T>, filter: SingleFilter<T>): UnwrappedFilter<T, Op, V> {
  const key = keys(filter)[0];
  const attribute = dataSource.attributes.find((a) => a.code === key);
  if (attribute == null) {
    throw new Error(`Developer Error: Invalid filter. Attribute not found for key: ${key}`);
  }
  const opValue = filter[key];
  if (opValue == null) {
    throw new Error('Developer Error: Invalid filter. Missing operator and value!');
  }
  // @ts-expect-error ignoreCase is optional
  const { ignoreCase, ...rest } = opValue;
  const op = keys(rest)[0] as unknown as Op;
  if (op == null) {
    throw new Error('Developer Error: Invalid filter. Missing operator!');
  }
  // @ts-expect-error op is a valid key
  const value = rest[op];
  return { key, op, value, attribute, ignoreCase };
}
