'use client';

import { useFilters } from '@/app/(secure)/amazon/dashboard/performance/components/context';
import { DonutSkeleton, MetricCardSkeleton } from '@/components/core/common/loading';
import { formatNumber } from '@/components/core/utils/formatCurrency';
import WithActionData from '@/components/core/WithActionData';
import { Metric } from '@/app/(secure)/amazon/dashboard/performance/components/metrics';
import PerformanceOverviewChart from './chart';

export default function LeftSection() {
  const filters = useFilters();

  return (
    <div className="flex w-96 flex-col gap-2">
      <WithActionData
        action="getPerformanceOverviewChartData"
        params={[filters]}
        fallback={
          <>
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <MetricCardSkeleton />
            <DonutSkeleton className="flex-2" />
          </>
        }
      >
        {(data) => (
          <>
            {data.map((row) => (
              <Metric key={row.hourType} label={row.hourType} value={formatNumber(row.hours)} />
            ))}
            <PerformanceOverviewChart data={data} />
          </>
        )}
      </WithActionData>
    </div>
  );
}
