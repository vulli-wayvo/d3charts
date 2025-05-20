import type { TransactionMapping } from './TransactionMapping.js';

export type Transaction = { parentAlias: string; parentId: string; mapping: Array<TransactionMapping> };
