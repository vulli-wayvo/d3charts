/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { Separator } from '@/components/ui/separator';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { cn } from '@/lib/utils';
import usePageTitle from '../hooks/usePageTitle';
import { UserProfile } from '@/components/user-profile';
import { ThemeToggle } from '@/components/theme-toggle';
import { updateProfile } from '@/app/(secure)/user/profile/actions';
import { useClientSession } from '@/components/core/session-context';
import { Suspense } from 'react';
import Suspended from '../common/Suspended';
import dynamic from 'next/dynamic';

const Breadcrumbs = dynamic(() => import('@/components/breadcrumbs'), {
  ssr: false,
});

export default function PageShell({
  title,
  children,
  headerEndContent,
  noPadding = false,
  hideThemeToggle = false,
}: Readonly<{
  title?: string;
  children: React.ReactNode;
  headerEndContent?: React.ReactNode;
  noPadding?: boolean;
  hideThemeToggle?: boolean;
}>) {
  const session = useClientSession();
  usePageTitle(title ?? 'Change this title');

  return (
    <Suspense fallback={<Suspended name="PageShell" />}>
      <header className="flex h-16 shrink-0 items-center gap-2 bg-sidebar px-4 text-sidebar-foreground transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
        <div className="flex flex-1 items-center gap-2">
          <SidebarTrigger
            className="-ml-1"
            onClick={() => updateProfile('sidebarOpen', !(session.settings.sidebarOpen ?? true))}
          />
          <Separator orientation="vertical" className="mr-2 bg-sidebar-border data-[orientation=vertical]:h-4" />
          <Breadcrumbs />
        </div>
        {headerEndContent}
        {!hideThemeToggle && <ThemeToggle />}
        <UserProfile hideThemeToggle={hideThemeToggle} />
      </header>
      <div className={cn('flex flex-1 flex-col gap-4 overflow-auto', !noPadding && 'p-4 pt-0')}>{children}</div>
    </Suspense>
  );
}
