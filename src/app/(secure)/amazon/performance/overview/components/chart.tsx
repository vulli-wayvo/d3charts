'use client';
import { PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { PerformanceOverviewChartData } from '../data';
import { formatNumber } from '@/components/core/utils/formatCurrency';
import NoDataFound from '@/components/core/common/NoDataFound';

const CHART_CONFIG = {} satisfies ChartConfig;

export default function PerformanceOverviewChart({ data }: { data: PerformanceOverviewChartData[] }) {
  return (
    <Card className="flex-2">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">Performance Overview</CardTitle>
      </CardHeader>
      <CardContent>
        {data.filter((row) => row.hours > 0).length > 0 ? (
          <ChartContainer config={CHART_CONFIG}>
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent valueFormatter={(value) => formatNumber(value)} />}
              />
              <Pie
                data={data}
                dataKey="hours"
                nameKey="hourType"
                innerRadius={60}
                fill="var(--chart-1)"
                label={({ value }) => formatNumber(value)}
                labelLine={false}
                paddingAngle={2}
                isAnimationActive={false}
              >
                {data.map((row, index) => (
                  <Cell key={row.hourType} fill={`var(--chart-${(index % 5) + 1})`} />
                ))}
              </Pie>
            </PieChart>
          </ChartContainer>
        ) : (
          <NoDataFound />
        )}
      </CardContent>
    </Card>
  );
}
