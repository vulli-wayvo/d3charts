'use client';

import { useSnapshot } from 'valtio';
import { queryStore, updateUsage, type CacheEntry } from './valtioQueryStore';
import stringify from 'fast-json-stable-stringify';
import { isErrorResponse, type ErrorResponse } from '../server/withDB';
import { AbortError, getErrorMessage } from '../common/error';
import { showError } from '@/components/core/common/Notification';
import type { ActionName, ActionOutput, ActionParams } from '@/lib/server/actions';

function getCacheKey<TParams extends unknown[]>(name: string, args: TParams): string {
  return `${name}:${stringify(args)}`;
}

async function fetchData<Params extends unknown[], Output>(
  action: string,
  params: Params,
): Promise<Output | ErrorResponse> {
  try {
    const response = await fetch(`/api/action`, {
      credentials: 'include',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: stringify([action, ...params]),
    });
    const { status, error, result } = await response.json();
    if (status === 'ERROR') {
      showError(error ?? 'Unknown error');
      return { status: 'ERROR', error: error ?? 'Unknown error' } as ErrorResponse;
    }
    return result;
  } catch (e) {
    if (e instanceof AbortError) {
      return [] as Output;
    }
    throw e;
  }
}

export function useQuery<T extends ActionName>(
  name: T,
  ...params: ActionParams<T>
): { status: 'loading' } | { status: 'error'; error: string } | { data: Awaited<ActionOutput<T>>; status: 'success' } {
  const cacheKey = getCacheKey(name, params);
  const snap = useSnapshot(queryStore);

  updateUsage(cacheKey);

  if (!queryStore[cacheKey]) {
    const promise = fetchData(name, params)
      .then((data) => {
        if (isErrorResponse(data)) {
          queryStore[cacheKey] = {
            status: 'error',
            error: data.error,
          };
        } else {
          queryStore[cacheKey] = {
            status: 'success',
            data,
          };
        }
      })
      .catch((error: unknown) => {
        queryStore[cacheKey] = {
          status: 'error',
          error: getErrorMessage(error),
        };
      });

    queryStore[cacheKey] = {
      status: 'loading',
      promise,
    };
  }

  const result = snap[cacheKey] as CacheEntry<Awaited<ActionOutput<T>>> | undefined;

  const { status, data, error } = result ?? { status: 'loading' };

  if (status === 'loading') {
    return { status };
  }

  if (status === 'error') {
    return { status, error: error ?? 'Unknown error' };
  }

  if (status === 'success' && data) {
    return { status, data };
  }

  throw new Error('Invalid query state');
}
