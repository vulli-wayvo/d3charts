import { cn } from '@/lib/utils';

function Skeleton({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      data-testid="skeleton"
      className={cn('bg-primary/10 dark:bg-primary/50 animate-pulse rounded-md', className)}
      {...props}
    />
  );
}

export { Skeleton };
