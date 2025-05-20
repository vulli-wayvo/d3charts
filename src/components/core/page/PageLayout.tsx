/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useSidebar } from '@/components/ui/sidebar';
import { Suspense } from 'react';
import Suspended from '../common/Suspended';
import { cn } from '@/lib/utils';

export default function PageLayout({
  icon,
  leftSection,
  mainSection,
  filterSection,
  subTitle,
  title,
  toolbar,
  children,
  transparentMainSection = false,
}: {
  icon?: React.ReactNode;
  leftSection?: React.ReactNode;
  mainSection?: React.ReactNode;
  filterSection?: React.ReactNode;
  subTitle?: React.ReactNode;
  title: string;
  toolbar?: React.ReactNode;
  children?: React.ReactNode;
  transparentMainSection?: boolean;
}) {
  const { toggleSidebar } = useSidebar();
  if (mainSection && children) {
    throw new Error('mainSection and children cannot both be provided');
  }

  return (
    <div className="flex h-full w-full flex-col gap-4 bg-accent p-4">
      <div className="flex h-12 w-full shrink-0 items-center gap-2">
        <div className="cursor-pointer" onClick={toggleSidebar} role="button" tabIndex={0}>
          {icon}
        </div>
        <div className="flex flex-1 select-none flex-col pl-2">
          <div className="font-semibold text-xl">{title}</div>
          <div className="font-light text-sm">{subTitle}</div>
        </div>
        <div className="flex items-center gap-2">
          <Suspense fallback={<Suspended name="Toolbar" />}>{toolbar}</Suspense>
        </div>
      </div>
      {filterSection && (
        <div className="min-h-14 shrink-0 rounded-lg border bg-background py-1">
          <Suspense fallback={<Suspended name="filterSection" />}>{filterSection}</Suspense>
        </div>
      )}
      {!leftSection ? (
        <div
          className={cn(
            'relative flex flex-1 overflow-hidden',
            transparentMainSection ? 'bg-transparent' : 'rounded-lg border bg-background',
          )}
        >
          {<Suspense fallback={<Suspended name="mainSection1" />}>{mainSection ?? children}</Suspense>}
        </div>
      ) : (
        <div className="flex flex-1 gap-4 overflow-hidden">
          <div className="flex max-h-full shrink-0 flex-col gap-4 overflow-auto">
            {<Suspense fallback={<Suspended name="leftSection" />}>{leftSection}</Suspense>}
          </div>
          <div className="relative flex-1 overflow-hidden rounded-lg border bg-background">
            {<Suspense fallback={<Suspended name="mainSection2" />}>{mainSection ?? children}</Suspense>}
          </div>
        </div>
      )}
    </div>
  );
}
