import { proxy } from 'valtio';

export type QueryStatus = 'loading' | 'success' | 'error';

export interface CacheEntry<T> {
  status: QueryStatus;
  data?: T;
  error?: string;
  promise?: Promise<void>;
}

export const queryStore = proxy<Record<string, CacheEntry<unknown>>>({});

const MAX_ENTRIES = 100;
const usageOrder = new Map<string, true>(); // keys in LRU order

function touchKey(key: string) {
  if (usageOrder.has(key)) usageOrder.delete(key); // move to end
  usageOrder.set(key, true);

  if (usageOrder.size > MAX_ENTRIES) {
    const oldestKey = usageOrder.keys().next().value;
    if (oldestKey) {
      usageOrder.delete(oldestKey);
      delete queryStore[oldestKey];
    }
  }
}

export function updateUsage(key: string) {
  touchKey(key);
}
