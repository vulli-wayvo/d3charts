import PageShell from '@/components/core/page/page-shell';
import { FiltersProvider } from './components/context';
import Filter from './components/filters/filters';
import { useFiltersFromParams } from '@/app/(secure)/amazon/utils';
import Suspended from '@/components/core/common/Suspended';
import { Suspense } from 'react';
import WithActionData from '@/components/core/WithActionData';
import SpendChart from './components/spend/chart-content';
import GeneralOnboardingChart from './components/general-onboarding-training/chart-content';
import ArAgingChart from './components/ar-aging/chart-content';
import USMapWithSites from './components/d3-map/USMapWithSites';
import Metrics, { Logo } from './components/metrics';
import PerformanceOverviewChart from './components/performance-overview/chart-content';
import { DonutSkeleton, MetricCardSkeleton } from '@/components/core/common/loading';
import ErrorCard from '@/components/core/common/error';
import { AlertCircle } from 'lucide-react';

export default function DashboardPage() {
  const filters = useFiltersFromParams();

  return (
    <FiltersProvider filters={filters}>
      <PageShell title="Dashboard" hideThemeToggle headerEndContent={<Filter key="filters" />}>
        <Suspense fallback={<Suspended name="DashboardPage" />}>
          <div className="grid-row-2 grid h-full max-h-full w-full flex-1 grid-cols-1 gap-4 pt-4">
            <div className="grid grid-cols-[1fr_minmax(160px,160px)_1fr] gap-4">
              <WithActionData
                action="getPerformanceOverviewData"
                params={[filters]}
                errorCard={(error) => (
                  <>
                    <ErrorCard>{error}</ErrorCard>
                    <AlertCircle className="h-4 w-4 text-destructive" />
                  </>
                )}
                fallback={
                  <>
                    <DonutSkeleton />
                    <div className="flex flex-col gap-4">
                      <Logo />
                      <MetricCardSkeleton />
                      <MetricCardSkeleton />
                      <MetricCardSkeleton />
                    </div>
                  </>
                }
              >
                {(data) => (
                  <>
                    <div>
                      <PerformanceOverviewChart data={data} />
                    </div>
                    <div>
                      <Metrics data={data} filters={filters} />
                    </div>
                  </>
                )}
              </WithActionData>
              <div className="relative">
                <WithActionData action="getMapData" fallback={<DonutSkeleton />}>
                  {(data) => <USMapWithSites data={data} filters={filters} />}
                </WithActionData>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <WithActionData action="getGeneralOnboardingData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <GeneralOnboardingChart data={data} />}
              </WithActionData>
              <WithActionData action="getArAgingData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <ArAgingChart data={data} />}
              </WithActionData>
              <WithActionData action="getSpendData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <SpendChart data={data} />}
              </WithActionData>
            </div>
          </div>
        </Suspense>
      </PageShell>
    </FiltersProvider>
  );
}
