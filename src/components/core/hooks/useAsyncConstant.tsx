import { use, useRef } from 'react';

type ResultBox<T> = { v: T };

export default function useAsyncConstant<T>(fn: () => Promise<T>): T {
  // @ts-expect-error ref.current will not be null
  const ref = useRef<ResultBox<T>>();

  if (!ref.current) {
    const v = use(fn());
    ref.current = { v };
  }

  return ref.current.v;
}
