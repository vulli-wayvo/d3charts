/* Copyright (c) 2023-present Wayvo Corp */

import { animate } from 'motion';
import { interpolate } from 'flubber';
import { Button } from '@/components/ui/button';
import { useEffect, useRef } from 'react';

const transition = { duration: 0.5 };

const paths = {
  copy: {
    color: 'gray',
    d: 'M384 352H224c-17.7 0-32-14.3-32-32V64c0-17.7 14.3-32 32-32H332.1c4.2 0 8.3 1.7 11.3 4.7l67.9 67.9c3 3 4.7 7.1 4.7 11.3V320c0 17.7-14.3 32-32 32zM433.9 81.9L366.1 14.1c-9-9-21.2-14.1-33.9-14.1H224c-35.3 0-64 28.7-64 64V320c0 35.3 28.7 64 64 64H384c35.3 0 64-28.7 64-64V115.9c0-12.7-5.1-24.9-14.1-33.9zM64 128c-35.3 0-64 28.7-64 64V448c0 35.3 28.7 64 64 64H224c35.3 0 64-28.7 64-64V416H256v32c0 17.7-14.3 32-32 32H64c-17.7 0-32-14.3-32-32V192c0-17.7 14.3-32 32-32h64V128H64z',
  },
  check: {
    color: 'green',
    d: 'M438.6 105.4c12.5 12.5 12.5 32.8 0 45.3l-256 256c-12.5 12.5-32.8 12.5-45.3 0l-128-128c-12.5-12.5-12.5-32.8 0-45.3s32.8-12.5 45.3 0L160 338.7 393.4 105.4c12.5-12.5 32.8-12.5 45.3 0z',
  },
};

const mixPaths = interpolate(paths.copy.d, paths.check.d, {
  maxSegmentLength: 1,
});

export default function CopyToClipboard(props: {
  text: string | (() => Promise<string>);
  tip?: string;
  class?: string;
}) {
  const pathRef = useRef<SVGPathElement>(null);
  const currentPathRef = useRef(paths.copy);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  function togglePath() {
    const el = pathRef.current;
    if (!el) return;
    currentPathRef.current = currentPathRef.current === paths.copy ? paths.check : paths.copy;
    animate(el, { fill: currentPathRef.current.color }, transition);
    animate((progress: number) => el.setAttribute('d', mixPaths(progress)), transition);
    timerRef.current = setTimeout(() => {
      currentPathRef.current = paths.copy;
      animate(el, { fill: paths.copy.color }, transition);
      el.setAttribute('d', paths.copy.d);
    }, 3000);
  }
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      data-tip={props.tip ?? 'Copy to clipboard'}
      onClick={async () => {
        const text = typeof props.text === 'function' ? await props.text() : props.text;
        navigator.clipboard.writeText(text);
        togglePath();
      }}
    >
      <svg width="24px" height="24px" viewBox="0 0 448 512">
        <path ref={pathRef} d={paths.copy.d} fill={paths.copy.color} />
      </svg>
    </Button>
  );
}
