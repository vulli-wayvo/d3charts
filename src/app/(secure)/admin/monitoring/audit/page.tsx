import { Suspense } from 'react';
import AuditDashboard from '@/components/core/admin/audit-dashboard';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Suspense fallback={<DashboardSkeleton />}>
        <AuditDashboard />
      </Suspense>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6 p-6">
      <Skeleton className="h-10 w-[250px]" />
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Skeleton className="h-24 rounded-lg" />
          <Skeleton className="h-24 rounded-lg" />
          <Skeleton className="h-24 rounded-lg" />
        </div>
        <Skeleton className="h-[500px] rounded-lg" />
      </div>
    </div>
  );
}
