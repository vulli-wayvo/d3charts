'use server';

import { getARAgingChartData } from '@/app/(secure)/amazon/performance/aging/data';
import { getArAgingData } from '@/app/(secure)/amazon/dashboard/performance/components/ar-aging/data';
import { getMapData } from '@/app/(secure)/amazon/dashboard/performance/components/d3-map/data';
import { getGeneralOnboardingData } from '@/app/(secure)/amazon/dashboard/performance/components/general-onboarding-training/data';
import { getPerformanceOverviewData } from '@/app/(secure)/amazon/dashboard/performance/components/performance-overview/data';
import { getSpendData } from '@/app/(secure)/amazon/dashboard/performance/components/spend/data';
import { getPerformanceOverviewChartData } from '@/app/(secure)/amazon/performance/overview/data';
import { getSpendChartData } from '@/app/(secure)/amazon/performance/spend/data';
import type { Session } from 'next-auth';
import type { PoolClient } from 'pg';
import { getToursByStatusData } from '@/app/(secure)/amazon/dashboard/tours/components/tours-by-status/data';
import { getToursByRegionData } from '@/app/(secure)/amazon/dashboard/tours/components/tours-by-region/data';
import { getToursByFrequencyData } from '@/app/(secure)/amazon/dashboard/tours/components/tours-by-frequency/data';

const ACTIONS = {
  getARAgingChartData: getARAgingChartData,
  getPerformanceOverviewData: getPerformanceOverviewData,
  getArAgingData: getArAgingData,
  getMapData: getMapData,
  getGeneralOnboardingData: getGeneralOnboardingData,
  getSpendData: getSpendData,
  getPerformanceOverviewChartData: getPerformanceOverviewChartData,
  getSpendChartData: getSpendChartData,
  getToursByStatusData: getToursByStatusData,
  getToursByRegionData: getToursByRegionData,
  getToursByFrequencyData: getToursByFrequencyData,
};

export type ActionName = keyof typeof ACTIONS;

export type ActionParams<T extends ActionName> = (typeof ACTIONS)[T] extends (
  client: PoolClient,
  session: Session,
  ...args: infer P extends unknown[]
) => any
  ? P
  : never;

export type ActionOutput<T extends ActionName> = ReturnType<(typeof ACTIONS)[T]>;

export default async function invokeAction<T extends ActionName>(
  client: PoolClient,
  session: Session,
  action: T,
  ...args: ActionParams<T>
) {
  const actionFn = ACTIONS[action] as unknown as (
    client: PoolClient,
    session: Session,
    ...args: ActionParams<T>
  ) => Promise<ActionOutput<T>>;
  if (!actionFn) {
    throw new Error(`Action ${action} not found!`);
  }
  return actionFn(client, session, ...args);
}
