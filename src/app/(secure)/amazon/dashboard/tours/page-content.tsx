import PageShell from '@/components/core/page/page-shell';
import { useFiltersFromParams } from '@/app/(secure)/amazon/utils';
import Suspended from '@/components/core/common/Suspended';
import { Suspense } from 'react';
import WithActionData from '@/components/core/WithActionData';
import GeneralOnboardingChart from './components/general-onboarding-training/chart-content';
import ToursByStatusChart from './components/tours-by-status/chart-content';
import ToursByRegionChart from './components/tours-by-region/chart-content';
import { DonutSkeleton } from '@/components/core/common/loading';
import { FiltersProvider } from '../performance/components/context';
import Filter from '../performance/components/filters/filters';
import ToursByFrequencyChart from './components/tours-by-frequency/chart-content';

export default function ToursPageContent() {
  const filters = useFiltersFromParams();

  return (
    <FiltersProvider filters={filters}>
      <PageShell title="Tours" hideThemeToggle headerEndContent={<Filter key="filters" />}>
        <Suspense fallback={<Suspended name="ToursPageContent" />}>
          <div className="grid-row-2 grid h-full max-h-full w-full flex-1 grid-cols-1 gap-4 pt-4">
            <div className="grid grid-cols-3 gap-4">
              <WithActionData action="getToursByStatusData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <ToursByStatusChart data={data} />}
              </WithActionData>
              <WithActionData action="getToursByRegionData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <ToursByRegionChart data={data} />}
              </WithActionData>
              <WithActionData action="getToursByFrequencyData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <ToursByFrequencyChart data={data} />}
              </WithActionData>
            </div>
            <div className="grid grid-cols-1 gap-4">
              <WithActionData action="getGeneralOnboardingData" params={[filters]} fallback={<DonutSkeleton />}>
                {(data) => <GeneralOnboardingChart data={data} />}
              </WithActionData>
            </div>
          </div>
        </Suspense>
      </PageShell>
    </FiltersProvider>
  );
}
