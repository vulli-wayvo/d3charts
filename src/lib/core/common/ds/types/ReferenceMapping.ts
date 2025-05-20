import type { StringKeyof } from './filter.js';

export type ReferenceMapping<T extends object, R extends object> = {
  code: StringKeyof<T>;
  refCode: StringKeyof<R>;
};
