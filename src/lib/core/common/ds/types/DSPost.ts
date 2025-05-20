import type { DBRow } from './filter.js';
import type { Transaction } from './Transaction.js';

export type DSPost<T extends object> = { datasourceId: string; rows: DBRow<T>[]; transaction?: Transaction };
