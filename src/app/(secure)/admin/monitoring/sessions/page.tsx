import { Suspense } from 'react';
import SessionsMonitor from '@/components/core/admin/sessions-monitor';
import { Skeleton } from '@/components/ui/skeleton';
import PageShell from '@/components/core/page/page-shell';
import PageLayout from '@/components/core/page/PageLayout';
import { Users } from 'lucide-react';

export default function SessionsMonitorPage() {
  return (
    <PageShell noPadding title="User Sessions Monitor">
      <PageLayout
        icon={<Users className="size-10 text-muted-foreground" />}
        title="User Sessions Monitor"
        subTitle="Track and manage active user sessions across your platform"
        transparentMainSection
      >
        <Suspense fallback={<SessionsLoadingSkeleton />}>
          <SessionsMonitor />
        </Suspense>
      </PageLayout>
    </PageShell>
  );
}

function SessionsLoadingSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[...Array(4)].map((_, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: index is fine here
          <Skeleton key={i} className="h-32 rounded-lg" />
        ))}
      </div>
      <Skeleton className="h-[500px] rounded-lg" />
    </div>
  );
}
