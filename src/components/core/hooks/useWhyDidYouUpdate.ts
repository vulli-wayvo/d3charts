/* Copyright (c) 2024-present WAYVO Corp. */

import { useEffect, useRef } from 'react';
import stringify from 'fast-json-stable-stringify';

// function stringify(obj: unknown) {
//   try {
//     return stableStringify(obj, {
//       replacer: (_key, value) => {
//         if (typeof value === 'function') {
//           return 'fn';
//         }
//         if (value && typeof value === 'object' && '$$typeof' in value) {
//           return value.$$typeof;
//         }
//         return value;
//       },
//     });
//   } catch (e) {
//     return getErrorMessage(e);
//   }
// }

// Add your component names here to debug
const debugNames = ['ItemAttributesDataTable'];

// Make sure to set this to false before committing
const debug = false;

/**
 * A hook that logs changes to React props that gets changed between renders.
 * @param name Component Name
 * @param props An object with the component props to be compared
 * @param printKeysOnly If true, only the keys that changed will be printed. If false, will print along with the values.
 */
export default function useWhyDidYouUpdate(name: string, props: Record<string, unknown>, printKeysOnly = false) {
  // Get a mutable ref object where we can store props ...
  // ... for comparison next time this hook runs.
  const previousProps = useRef<Record<string, unknown>>(null);

  useEffect(() => {
    if (!debug || !debugNames.includes(name)) {
      return;
    }
    console.info('%c[why-did-you-update]', 'color: gray;', `[${name}] mounted!`);
    return () => {
      console.info('%c[why-did-you-update]', 'color: gray;', `[${name}] unmounted!`);
    };
  }, [name]);

  useEffect(() => {
    if (!debug || !debugNames.includes(name)) {
      return;
    }
    const prev = previousProps.current;
    if (prev) {
      // Get all keys from previous and current props
      const allKeys = Object.keys({ ...prev, ...props });
      // Use this object to keep track of changed props
      const changesObj: Record<string, unknown> = {};
      const changedKeys: string[] = [];
      // Iterate through keys
      allKeys.forEach((key) => {
        // If previous is different from current
        if (prev[key] !== props[key]) {
          // Add to changesObj
          if (printKeysOnly) {
            changedKeys.push(key);
          } else {
            changesObj[key] = {
              from: stringify(prev[key]),
              to: stringify(props[key]),
            };
          }
        }
      });

      // If changesObj not empty then output to console
      if (Object.keys(changesObj).length || changedKeys.length) {
        console.info('%c[why-did-you-update]', 'color: gray;', `[${name}]`, printKeysOnly ? changedKeys : changesObj);
      } else {
        console.info('%c[why-did-you-update]', 'color: gray;', `[${name}]`, 'no changes!');
      }
    }

    // Finally update previousProps with current props for next hook call
    previousProps.current = props;
  }, [name, props, printKeysOnly]);
}
