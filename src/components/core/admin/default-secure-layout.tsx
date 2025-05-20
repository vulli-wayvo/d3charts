'use client';

import { SessionProvider } from '@/components/core/session-provider';
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar';
import type { UserSession } from '@/lib/core/common/types/UserSession';
import { SidebarRight } from '../theme/theme-sidebar';
import { useShowThemeCustomization } from '@/app/(secure)/admin/config/themes/page';
import { Suspense } from 'react';
import Suspended from '../common/Suspended';
import dynamic from 'next/dynamic';
const AppSidebar = dynamic(() => import('@/components/app-sidebar'), {
  ssr: false,
});

export default function DefaultSecureLayout({
  children,
  session,
}: Readonly<{
  children: React.ReactNode;
  session: UserSession;
}>) {
  const show = useShowThemeCustomization();
  return (
    <SessionProvider session={session}>
      <SidebarProvider defaultOpen={session.settings.sidebarOpen ?? true}>
        <AppSidebar />
        <SidebarInset>
          <Suspense fallback={<Suspended name="DefaultSecureLayout" />}>{children}</Suspense>
        </SidebarInset>
        {show && <SidebarRight />}
      </SidebarProvider>
    </SessionProvider>
  );
}
