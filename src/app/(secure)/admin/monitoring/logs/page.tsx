import { Suspense } from 'react';
import LogViewer from '@/components/core/log/log-viewer';
import LogViewerSkeleton from '@/components/core/log/log-viewer-skeleton';

export default function LogsPage() {
  return (
    <Suspense fallback={<LogViewerSkeleton />}>
      <LogViewer />
    </Suspense>
  );
}
