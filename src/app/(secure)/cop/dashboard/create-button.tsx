'use client';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { type LucideIcon, Plus } from 'lucide-react';

export interface CreateAction {
  id: string;
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  description?: string;
}

interface CreateButtonProps {
  actions: CreateAction[];
  className?: string;
  variant?: 'default' | 'floating';
}

export function CreateButton({ actions, className, variant = 'default' }: CreateButtonProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="default"
          className={cn(
            'h-10 w-10',
            variant === 'floating' && 'fixed right-6 bottom-6 h-14 w-14 rounded-full shadow-lg hover:shadow-xl',
            className,
          )}
        >
          <Plus className="w- h-5" />
          <span className="sr-only">Quick Actions</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <DropdownMenuItem
              key={action.id}
              onClick={action.onClick}
              className="flex cursor-pointer items-center gap-2 p-3"
            >
              <div className="flex flex-1 items-center gap-3">
                <Icon className="h-5 w-5 text-blue-500" />
                <div className="flex flex-col">
                  <span className="font-medium">{action.label}</span>
                  {action.description && <span className="text-muted-foreground text-xs">{action.description}</span>}
                </div>
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
