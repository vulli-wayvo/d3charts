'use client';

import { useEffect } from 'react';
import { WaveDots } from './WaveDots';

const debug = true;

export default function Suspended({ name }: { name: string }) {
  if (debug) {
    console.info('Suspended.render', name);
  }
  useEffect(() => {
    if (!debug) {
      return;
    }
    console.info('Suspended.mount', name);
    return () => {
      console.info('Suspended.unmount', name);
    };
  }, [name]);

  return <WaveDots active reason={name} />;
}
