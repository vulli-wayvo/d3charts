'use client';

import type { LucideIcon } from 'lucide-react';

import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';

export type OneLevelNavItem = {
  title: string;
  url: string;
  icon: LucideIcon;
  roles: string[];
  retainSearchParams?: boolean;
};

export function OneLevelNav({
  title,
  items,
}: {
  title: string;
  items: OneLevelNavItem[];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{title}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.title}>
            <SidebarMenuButton asChild isActive={pathname.startsWith(item.url)}>
              <Link href={`${item.url}${item.retainSearchParams ? `?${searchParams.toString()}` : ''}`}>
                <item.icon />
                <span>{item.title}</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}
