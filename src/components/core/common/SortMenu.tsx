/* Copyright (c) 2024-present WAYVO Corp. */

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon, X } from 'lucide-react';
import { memo, useState } from 'react';
import useWhyDidYouUpdate from '../hooks/useWhyDidYouUpdate';
import type { SortDirection } from '../pivot/PivotTypes';
import { WaveDots } from './WaveDots';

function SortMenu(props: {
  onSort: (direction?: SortDirection) => Promise<void>;
  sortDirection?: SortDirection;
  className?: string;
  iconClassName?: string;
  sortIcon?: React.ReactNode;
}) {
  useWhyDidYouUpdate('SortMenu', props);
  const { onSort, sortDirection, className, iconClassName, sortIcon } = props;
  const [isSorting, setIsSorting] = useState(false);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {isSorting ? (
          <WaveDots active />
        ) : (
          <SortIcon
            sortDirection={sortDirection}
            className={className}
            iconClassName={iconClassName}
            sortIcon={sortIcon}
          />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem
          className="cursor-pointer"
          disabled={sortDirection === 'ascending'}
          onClick={() => {
            setIsSorting(true);
            onSort('ascending').finally(() => setIsSorting(false));
          }}
          data-testid="sort-ascending"
        >
          <ArrowUpIcon className={iconClassName} /> Order Ascending
        </DropdownMenuItem>
        <DropdownMenuItem
          className="cursor-pointer"
          disabled={sortDirection === 'descending'}
          onClick={() => {
            setIsSorting(true);
            onSort('descending').finally(() => setIsSorting(false));
          }}
          data-testid="sort-descending"
        >
          <ArrowDownIcon className={iconClassName} /> Order Descending
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={sortDirection == null}
          onClick={() => {
            setIsSorting(true);
            onSort().finally(() => setIsSorting(false));
          }}
          data-testid="sort-remove"
        >
          <X /> Remove Order
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function SortIcon({
  sortDirection,
  className,
  iconClassName,
  sortIcon,
  ...props
}: {
  sortDirection?: SortDirection;
  className?: string;
  iconClassName?: string;
  sortIcon?: React.ReactNode;
} & React.ComponentProps<typeof Button>) {
  let description = 'Unsorted';
  let icon = <ArrowUpDownIcon className={iconClassName} />;
  if (sortDirection != null) {
    description = `sorted ${sortDirection === 'ascending' ? 'ascending' : 'descending'}`;
    icon =
      sortDirection === 'ascending' ? (
        <ArrowUpIcon className={iconClassName} />
      ) : (
        <ArrowDownIcon className={iconClassName} />
      );
  }

  return (
    <Button
      data-testid="sort-icon"
      className={cn('cursor-pointer', className)}
      variant="ghost"
      size="icon"
      data-tip={description}
      {...props}
    >
      {sortIcon ?? icon}
    </Button>
  );
}

export default memo(SortMenu);
