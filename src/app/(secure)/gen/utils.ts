/* Copyright (c) 2024-present Wayvo Corp. */

import type { Column } from './types';
import { camelCase, startCase } from 'lodash-es';

export function canBePrimaryKey(pgType: string, maxLength?: number) {
  switch (pgType) {
    case 'integer':
    case 'smallint':
    case 'numeric':
    case 'bigint':
    case 'uuid':
      return true;
    case 'character varying':
    case 'character':
      return maxLength == null || (maxLength > 3 && maxLength <= 256);
    default:
      return false;
  }
}

// Function to map PostgreSQL data types to attribute types
export function getAttributeType(pgType: string, maxLength: number) {
  switch (pgType) {
    case 'integer':
    case 'smallint':
    case 'bigint':
    case 'numeric':
    case 'double precision':
    case 'real':
      return 'Number';
    case 'boolean':
      return 'Boolean';
    case 'timestamp with time zone':
    case 'timestamp without time zone':
    case 'date':
      return 'Date';
    case 'time without time zone':
      return 'Time';
    case 'jsonb':
    case 'ARRAY':
    case 'interval':
      return 'JSON';
    case 'character varying':
    case 'character':
      return maxLength === 1 ? 'YN' : 'Text';
    case 'text':
    case 'uuid':
      return 'Text';
    default:
      return null;
  }
}

export function getAttributes(columns: Column[], index?: number) {
  const attributes = columns
    .map((column) => {
      const type = getAttributeType(column.type, column.maxLength);
      const primary = column.primary ? `\n      primary: true,` : '';
      const optional = !column.nullable ? `\n      optional: false,` : '';
      const allowDecimals = column.allowDecimals ? `\n      allowDecimals: true,` : '';
      const excludeTime = column.excludeTime ? `\n      excludeTime: true,` : '';
      const maxLength = column.maxLength ? `\n      maxLength: ${column.maxLength},` : '';
      return `
    {
      ...DefaultAttribute,
      code: '${camelCase(column.name)}${index ?? ''}',
      name: '${startCase(camelCase(column.name))}${index ?? ''}',
      type: ${type ? `'${type}'` : `'Text' /* NOT IMPLEMENTED!: ${column.type} ${JSON.stringify(column)} */`},
      column: '${column.name}',${maxLength}${primary}${optional}${allowDecimals}${excludeTime}
    }`;
    })
    .join(',');

  return attributes;
}

// Function to map PostgreSQL data types to JavaScript data types
function getDataType(pgType: string, maxLength: number, allowDecimals: boolean, excludeTime: boolean) {
  switch (pgType) {
    case 'integer':
    case 'smallint':
    case 'bigint':
      return 'number';
    case 'numeric':
    case 'double precision':
    case 'real':
      return allowDecimals ? 'number' : 'number';
    case 'boolean':
      return 'boolean';
    case 'timestamp with time zone':
    case 'timestamp without time zone':
      return excludeTime ? 'ISODateString' : 'ISODateTimeString';
    case 'date':
      return 'ISODateString';
    case 'time without time zone':
      return 'ISOTimeString';
    case 'character varying':
    case 'text':
    case 'character':
    case 'uuid':
      return maxLength === 1 ? 'YN' : 'string';
    default:
      return 'unknown';
  }
}

export function getInterfaceFields(columns: Column[], index?: number) {
  let hasYNField = false;
  let hasDateTime = false;
  let hasDate = false;
  let hasTime = false;
  const fields = columns
    .map((column) => {
      const type = getDataType(column.type, column.maxLength, column.allowDecimals, column.excludeTime);
      if (type === 'YN') {
        hasYNField = true;
      }
      if (type === 'ISODateTimeString') {
        hasDateTime = true;
      }
      if (type === 'ISODateString') {
        hasDate = true;
      }
      if (type === 'ISOTimeString') {
        hasTime = true;
      }
      if (type === 'unknown') {
        return `  ${camelCase(column.name)}${index ?? ''}${
          column.nullable ? '?' : ''
        }: ${type}${column.nullable ? ' | null' : ''}; // ${column.type}`;
      }
      return `  ${camelCase(column.name)}${index ?? ''}${
        column.nullable ? '?' : ''
      }: ${type}${column.nullable ? ' | null' : ''};`;
    })
    .join('\n');

  return { fields, hasYNField, hasDateTime, hasDate, hasTime };
}

export function getDefaultOperatorForType(type: string) {
  if (['Select'].includes(type)) {
    return 'is';
  }
  switch (type) {
    case 'Date':
      return 'on';
    case 'Number':
      return 'eq';
    case 'Boolean':
      return 'istrue';
    case 'YN':
      return 'is';
    case 'TF':
      return 'is';
    default:
      return 'is';
  }
}
