'use client';

import { FiltersProvider } from '@/app/(secure)/amazon/dashboard/performance/components/context';
import Filter from '@/app/(secure)/amazon/dashboard/performance/components/filters/filters';
import { useFiltersFromParams } from '@/app/(secure)/amazon/utils';
import Suspended from '@/components/core/common/Suspended';
import PageShell from '@/components/core/page/page-shell';
import { Suspense } from 'react';
import TableWithSearch from './components/table-with-search';
import LeftSection from './components/left-section';

export default function PerformanceOverviewDetailsPage() {
  const filters = useFiltersFromParams();
  return (
    <FiltersProvider filters={filters}>
      <PageShell title="Performance Overview Details" headerEndContent={<Filter key="filters" />}>
        <Suspense fallback={<Suspended name="PerformanceOverviewDetailsPage" />}>
          <div className="flex h-full w-full gap-2 pt-4">
            <LeftSection />
            <TableWithSearch />
          </div>
        </Suspense>
      </PageShell>
    </FiltersProvider>
  );
}
