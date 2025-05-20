'use client';

import { type ModuleMenuItems, ModuleNav } from '@/components/nav-main';
import { BookOpen, GalleryVerticalEnd, LayoutDashboard, Users } from 'lucide-react';
import * as React from 'react';
// import { NavProjects } from '@/components/nav-projects';
import { NavUser } from '@/components/nav-user';
import { TeamSwitcher, type Team } from '@/components/team-switcher';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader } from '@/components/ui/sidebar';
import { Settings2, Sparkles } from 'lucide-react';
import { OneLevelNav, type OneLevelNavItem } from './one-level-nav';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

const data: {
  teams: Team[];
} = {
  teams: [
    {
      name: 'Ordering Portal',
      logo: GalleryVerticalEnd,
      module: 'cop',
      page: 'dashboard',
    },
    {
      name: 'Amazon Portal',
      logo: GalleryVerticalEnd,
      module: 'amazon',
      page: 'dashboard/performance',
    },
  ],
};

const copModules: ModuleMenuItems[] = [
  {
    title: 'Administration',
    url: '/admin',
    defaultGroupUrl: '/config',
    pageGroups: [
      {
        title: 'Config',
        url: '/config',
        icon: Settings2,
        isExpanded: true,
        defaultPageUrl: '/users',
        pages: [
          {
            title: 'Users',
            url: '/users',
            roles: ['admin'],
          },
          {
            title: 'Roles',
            url: '/roles',
            roles: ['admin'],
          },
          {
            title: 'Themes',
            url: '/themes',
            roles: ['admin'],
          },
        ],
      },
      {
        title: 'Maintenance',
        url: '/maintenance',
        icon: BookOpen,
        defaultPageUrl: '/themes',
        pages: [
          {
            title: 'Settings',
            url: '/settings',
            roles: ['admin'],
          },
          {
            title: 'Audit',
            url: '/audit',
            roles: ['admin'],
          },
        ],
      },
      {
        title: 'Monitoring',
        url: '/monitoring',
        icon: BookOpen,
        defaultPageUrl: '/health',
        pages: [
          {
            title: 'Health',
            url: '/health',
            roles: ['admin'],
          },
          {
            title: 'Logs',
            url: '/logs',
            roles: ['admin'],
          },
          {
            title: 'Metrics',
            url: '/metrics',
            roles: ['admin'],
          },
          {
            title: 'User Sessions',
            url: '/sessions',
            roles: ['admin'],
          },
          {
            title: 'Audit',
            url: '/audit',
            roles: ['admin'],
          },
        ],
      },
    ],
  },
];

const cpModules: ModuleMenuItems[] = [
  {
    title: 'Details',
    url: '/amazon',
    defaultGroupUrl: '/performance',
    pageGroups: [
      {
        title: 'Performance & Financial',
        url: '/performance',
        icon: Settings2,
        isExpanded: true,
        defaultPageUrl: '/overview',
        pages: [
          {
            title: 'Overview',
            url: '/overview',
            roles: ['admin'],
            retainSearchParams: true,
          },
          {
            title: 'Spend',
            url: '/spend',
            roles: ['admin'],
            retainSearchParams: true,
          },
          {
            title: 'Aging',
            url: '/aging',
            roles: ['admin'],
            retainSearchParams: true,
          },
        ],
      },
    ],
  },
];

const teamMenu: Record<string, { title: string; modules: ModuleMenuItems[]; oneLevelNav: OneLevelNavItem[] }> = {
  cop: {
    title: 'Custom Ordering Portal',
    modules: copModules,
    oneLevelNav: [
      {
        title: 'Dashboard',
        url: '/cop/dashboard',
        icon: LayoutDashboard,
        roles: ['admin'],
      },
      {
        title: 'Ask AI',
        url: '/chat',
        icon: Sparkles,
        roles: ['admin'],
      },
      {
        title: 'User Account Management',
        url: '/cop/uam',
        icon: Users,
        roles: ['admin'],
      },
    ],
  },
  amazon: {
    title: 'Amazon Portal',
    modules: cpModules,
    oneLevelNav: [
      {
        title: 'Performance & Financial',
        url: '/amazon/dashboard/performance',
        icon: LayoutDashboard,
        roles: ['admin'],
        retainSearchParams: true,
      },
      {
        title: 'Tours',
        url: '/amazon/dashboard/tours',
        icon: LayoutDashboard,
        roles: ['admin'],
        retainSearchParams: true,
      },
      {
        title: 'Ask AI',
        url: '/chat',
        icon: Sparkles,
        roles: ['admin'],
      },
    ],
  },
};

function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [activeTeam, setActiveTeam] = React.useState(data.teams[0]);
  const pathname = usePathname();
  useEffect(() => {
    const activeTeam = data.teams.find((team) => pathname.startsWith(`/${team.module}/`));
    if (activeTeam) {
      setActiveTeam(activeTeam);
    }
  }, [pathname]);

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} activeTeam={activeTeam} setActiveTeam={setActiveTeam} />
      </SidebarHeader>
      <SidebarContent>
        <OneLevelNav items={teamMenu[activeTeam.module].oneLevelNav} title={teamMenu[activeTeam.module].title} />
        {teamMenu[activeTeam.module].modules.map((module) => (
          <ModuleNav key={module.title} module={module} />
        ))}
        {/* <NavProjects projects={data.projects} /> */}
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      {/* <SidebarRail /> */}
    </Sidebar>
  );
}

export default React.memo(AppSidebar);
