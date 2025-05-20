import type { Filters, PerformanceOverviewData } from '../performance-overview/data';
import { formatNumber } from '@/components/core/utils/formatCurrency';

export function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-lg border">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-extrabold text-3xl text-chart-1">{value}</span>
    </div>
  );
}

export function Logo() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 rounded-lg border p-4 text-border">
      <svg
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 58 58"
        xmlSpace="preserve"
        className="max-w-[140px]"
      >
        <path
          fill="currentColor"
          d="M57.819 0V0.852H56.4864C55.8015 0.852 54.837 0.978 53.3596 2.098C51.8812 3.218 51.8671 6.955 51.8671 6.955V17.037H49.6113L41.2386 20.523V5.257L36.2332 22.772L34.4138 28.674L25.5202 57.497H24.7991L8.07796 5.619V50.58C8.07796 50.58 8.14233 52.494 9.5956 54.408C11.0499 56.322 14.4542 56.178 14.4542 56.178V57.498H0V56.25C0 56.25 2.82608 56.431 4.4473 54.552C6.06953 52.675 5.95186 50.725 5.95186 50.725V5.222C5.95186 1.321 1.51261 0.852 1.51261 0.852H0V0H17.1214L29.1619 38.037L33.39 23.961L33.4312 23.951L40.7328 0H57.819ZM51.9204 20.262H50.1413L35.3863 26.437L35.9385 27.496C35.9385 27.496 39.4233 25.786 41.6339 27.279V50.633C41.6339 50.633 41.7304 52.582 41.1773 54.099C40.6251 55.616 39.4716 56.362 38.0787 56.554C36.6847 56.748 35.675 56.651 35.675 56.651V58H58V56.58C58 56.58 56.2933 56.723 55.4042 56.554C54.5152 56.386 51.9204 55.496 51.9204 50.873V20.262Z"
        />
      </svg>
      <span className="whitespace-nowrap font-extrabold text-2xl">One Touch</span>
    </div>
  );
}

export default function Metrics({ data }: { data: PerformanceOverviewData[]; filters: Filters }) {
  const avgHpw = data.length > 0 ? data.reduce((acc, curr) => acc + curr.total, 0) / data.length : 0;
  const avgFillRate = data.length > 0 ? data.reduce((acc, curr) => acc + curr.fillrate, 0) / data.length : 0;
  const atpw = data.length > 0 ? data.reduce((acc, curr) => acc + curr.nbot, 0) / data.length : 0;
  return (
    <div className="flex h-full w-full flex-col gap-4">
      <Logo />
      <Metric label="Avg. HPW" value={formatNumber(avgHpw)} />
      <Metric label="Avg. Fill Rate" value={formatNumber(avgFillRate, 2)} />
      <Metric label="ATPW" value={formatNumber(atpw)} />
    </div>
  );
}
