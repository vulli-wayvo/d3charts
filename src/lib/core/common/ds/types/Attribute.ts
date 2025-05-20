import type { AttributeType } from './AttributeType';
import type { StringKeyof } from './filter';
import type { ReferenceMetadata } from './ReferenceMetadata';

export type WHO =
  | 'createdAt'
  | 'createdBy'
  | 'creationDate'
  | 'lastUpdateDate'
  | 'lastUpdatedBy'
  | 'updatedAt'
  | 'updatedBy';

export const WHOAttributes: WHO[] = [
  'createdAt',
  'createdBy',
  'creationDate',
  'lastUpdateDate',
  'lastUpdatedBy',
  'updatedAt',
  'updatedBy',
];

export function isWhoAttribute<T extends object>(attr: Attribute<T>): boolean {
  return WHOAttributes.includes(attr.code as WHO);
}

export type Attribute<T extends object> = {
  code: StringKeyof<T>;
  name: string;
  type: AttributeType;
  column?: string;
  insert?: boolean;
  update?: boolean;
  select?: boolean;
  export?: boolean;
  query?: boolean;
  audit?: boolean;
  primary?: boolean;
  auto?: boolean;
  optional?: boolean;
  maxLength?: number;
  defaultValue?: string;
  param?: string;
  out?: boolean;
  min?: number;
  max?: number;
  calculated?: boolean;
  noUppercaseSearch?: boolean;
  ref?: ReferenceMetadata;
  refAlias?: string;
  refTableName?: string;
  refWhereClause?: string;
  enumValues?: Array<string>;
  allowDecimals?: boolean;
  excludeTime?: boolean;
};
