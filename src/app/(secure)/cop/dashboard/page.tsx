import PageShell from '@/components/core/page/page-shell';
import { ClientDashboardContent } from './page-content';

export default function ClientDashboardPage() {
  return (
    <PageShell title="Dashboard">
      <ClientDashboardContent />
    </PageShell>
  );
}
