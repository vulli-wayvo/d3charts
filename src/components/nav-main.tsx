'use client';

import { ChevronRight, type LucideIcon } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from '@/components/ui/sidebar';
import { usePathname, useSearchParams } from 'next/navigation';
import { useClientSession } from '@/components/core/session-context';
import { useMemo, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { WaveDots } from './core/common/WaveDots';

export type ModuleMenuItems = {
  title: string;
  url: string;
  defaultGroupUrl: string;
  pageGroups: PageGroup[];
};

export type PageGroup = {
  title: string;
  url: string;
  icon: LucideIcon;
  isExpanded?: boolean;
  defaultPageUrl: string;
  pages: PageItem[];
};

export type PageItem = {
  title: string;
  url: string;
  roles: string[];
  retainSearchParams?: boolean;
};

export function ModuleNav({ module: fullModule }: { module: ModuleMenuItems }) {
  const pathname = usePathname();
  const { roles } = useClientSession();

  const moduleMenu = useMemo(() => {
    let pageGroups = fullModule.pageGroups.map((group) => {
      return {
        ...group,
        pages: group.pages.filter((page) => page.roles?.some((role) => roles.includes(role))),
      };
    });

    pageGroups = pageGroups.filter((group) => group.pages.length > 0);

    if (pageGroups.length === 0) {
      return null;
    }

    return {
      ...fullModule,
      pageGroups,
    };
  }, [fullModule, roles]);

  if (!moduleMenu) {
    return null;
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{moduleMenu.title}</SidebarGroupLabel>
      <SidebarMenu>
        {moduleMenu.pageGroups.map((group) => (
          <Collapsible
            key={group.title}
            asChild
            defaultOpen={group.isExpanded || pathname.startsWith(`${moduleMenu.url}${group.url}`)}
            className="group/collapsible"
          >
            <SidebarMenuItem>
              <CollapsibleTrigger asChild>
                <SidebarMenuButton
                  tooltip={group.title}
                  isActive={pathname.startsWith(`${moduleMenu.url}${group.url}`)}
                >
                  {group.icon && <group.icon />}
                  <span>{group.title}</span>
                  <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                </SidebarMenuButton>
              </CollapsibleTrigger>
              <CollapsibleContent>
                <SidebarMenuSub>
                  {group.pages?.map((page) => (
                    <PageMenuItem key={page.title} page={page} group={group} moduleMenu={moduleMenu} />
                  ))}
                </SidebarMenuSub>
              </CollapsibleContent>
            </SidebarMenuItem>
          </Collapsible>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  );
}

function PageMenuItem({ page, group, moduleMenu }: { page: PageItem; group: PageGroup; moduleMenu: ModuleMenuItems }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();

  return (
    <SidebarMenuSubItem key={page.title}>
      <SidebarMenuSubButton
        asChild
        data-testid={`${moduleMenu.url}${group.url}${page.url}`}
        isActive={pathname.startsWith(`${moduleMenu.url}${group.url}${page.url}`)}
        onClick={() => {
          const href = `${moduleMenu.url}${group.url}${page.url}${page.retainSearchParams ? `?${searchParams.toString()}` : ''}`;
          if (href.startsWith(pathname)) {
            return;
          }
          startTransition(() => {
            router.push(href);
          });
        }}
        className="cursor-pointer"
      >
        <div className="justify-between">
          {page.title} {isPending && <WaveDots active />}
        </div>
      </SidebarMenuSubButton>
    </SidebarMenuSubItem>
  );
}
