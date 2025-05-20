/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { useFilters } from '@/app/(secure)/amazon/dashboard/performance/components/context';
import { DonutSkeleton, MetricCardSkeleton } from '@/components/core/common/loading';
import { formatNumber } from '@/components/core/utils/formatCurrency';
import WithActionData from '@/components/core/WithActionData';
import { Metric } from '@/app/(secure)/amazon/dashboard/performance/components/metrics';
import Chart from './chart';

export default function LeftSection() {
  const filters = useFilters();

  return (
    <div className="flex w-96 flex-col gap-2">
      <WithActionData
        action="getARAgingChartData"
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
        {(data) => {
          const labels = data.map((row) => row.label);
          const uniqueLabels = [...new Set(labels)];
          const groupedData = uniqueLabels.map((label) => {
            return {
              label,
              value: data
                .filter((row) => row.label === label)
                .map((r) => r.value)
                .reduce((acc, curr) => acc + curr, 0),
            };
          });
          return (
            <>
              <div className="flex gap-2">
                {groupedData.map((row) => (
                  <Metric key={row.label} label={row.label} value={formatNumber(row.value)} />
                ))}
              </div>
              <Chart data={data} />
            </>
          );
        }}
      </WithActionData>
    </div>
  );
}
