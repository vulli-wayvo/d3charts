import LoadingSkeleton from '@/components/core/common/loading';
import { Suspense } from 'react';
import { cn } from '@/lib/utils';

export default function DashboardFrame({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn('relative flex h-full w-full', className)}>
      <Suspense fallback={<LoadingSkeleton />}>{children}</Suspense>
    </div>
  );
}
