'use client';

import { useLayoutEffect } from 'react';
import { colors } from './colors';
import useTheme from '@/components/core/hooks/useTheme';

export default function AmazonLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { setTheme } = useTheme();

  useLayoutEffect(() => {
    setTheme('dark');
    const root = document.documentElement;
    const originalValues = Object.fromEntries(
      Object.keys(colors).map((key) => [key, getComputedStyle(root).getPropertyValue(`--${key}`).trim()]),
    );
    Object.entries(colors).forEach(([key, value]) => {
      root.style.setProperty(`--${key}`, value);
    });

    return () => {
      Object.entries(originalValues).forEach(([key, value]) => {
        root.style.setProperty(`--${key}`, value);
      });
    };
  }, [setTheme]);
  return <>{children}</>;
}
