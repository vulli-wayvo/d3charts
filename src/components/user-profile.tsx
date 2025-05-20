'use client';

import { signOut } from '@/auth';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { LogOut, Moon, Settings, Sun, User } from 'lucide-react';
import Link from 'next/link';
import { useClientSession } from '@/components/core/session-context';
import { Button } from './ui/button';
import useTheme from '@/components/core/hooks/useTheme';

export function UserProfile({ hideThemeToggle = false }: { hideThemeToggle?: boolean }) {
  const { setTheme, theme } = useTheme();
  const session = useClientSession();

  if (!session.id) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="shrink-0 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
        >
          <Avatar className="h-8 w-8 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
            <AvatarImage src={session.image ?? undefined} alt={session.name} />
            <AvatarFallback className="rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
              {session.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg border-sidebar-border bg-sidebar text-sidebar-foreground"
        align="end"
      >
        <DropdownMenuLabel className="p-0 font-normal">
          <div className="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
            <Avatar className="h-8 w-8 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
              <AvatarImage src={session.image ?? undefined} alt={session.name} />
              <AvatarFallback className="rounded-lg bg-sidebar-accent text-sidebar-accent-foreground">
                {session.name.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="grid flex-1 text-left text-sm leading-tight">
              <span className="truncate font-medium">{session.name}</span>
              <span className="truncate text-xs">{session.email}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-sidebar-border" />
        <DropdownMenuGroup>
          <DropdownMenuItem className="focus:bg-sidebar-accent focus:text-sidebar-accent-foreground">
            <User />
            <Link prefetch={false} className="w-full" href="/user/profile">
              Profile
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem className="focus:bg-sidebar-accent focus:text-sidebar-accent-foreground">
            <Settings />
            <Link prefetch={false} className="w-full" href="/user/settings">
              Settings
            </Link>
          </DropdownMenuItem>
          {!hideThemeToggle && (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger
                className={`gap-2 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus:bg-sidebar-accent focus:text-sidebar-accent-foreground data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-sidebar-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0`}
              >
                <Sun className="block dark:hidden" />
                <Moon className="hidden dark:block" />
                Dark mode
              </DropdownMenuSubTrigger>

              <DropdownMenuSubContent className="border-sidebar-border bg-sidebar text-sidebar-foreground">
                <DropdownMenuRadioGroup
                  value={theme}
                  onValueChange={async (theme) => {
                    await setTheme(theme);
                  }}
                >
                  <DropdownMenuRadioItem
                    className="focus:bg-sidebar-accent focus:text-sidebar-accent-foreground"
                    value="light"
                  >
                    Light
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    className="focus:bg-sidebar-accent focus:text-sidebar-accent-foreground"
                    value="dark"
                  >
                    Dark
                  </DropdownMenuRadioItem>
                  <DropdownMenuRadioItem
                    className="focus:bg-sidebar-accent focus:text-sidebar-accent-foreground"
                    value="system"
                  >
                    System
                  </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator className="bg-sidebar-border" />
        <DropdownMenuItem
          onClick={() => signOut()}
          className="focus:bg-sidebar-accent focus:text-sidebar-accent-foreground"
        >
          <LogOut />
          Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
