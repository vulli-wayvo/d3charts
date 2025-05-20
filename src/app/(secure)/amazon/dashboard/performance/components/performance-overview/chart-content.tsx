'use client';
import { ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';
import type { PerformanceOverviewData } from './data';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import NoDataFound from '@/components/core/common/NoDataFound';

const chartConfig = {
  total: {
    label: 'HPW',
    color: 'var(--chart-2)',
  },
  fillrate: {
    label: 'Fill Rate %',
    color: 'var(--chart-1)',
  },
  nbotpc: {
    label: 'NBOT %',
    color: 'var(--chart-3)',
  },
} satisfies ChartConfig;

export default function PerformanceOverviewChart({ data }: { data: PerformanceOverviewData[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          Performance Overview
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              router.push(`/amazon/performance/overview?${searchParams.toString()}`);
            }}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {data.filter((row) => row.total > 0).length > 0 ? (
          <ChartContainer config={chartConfig}>
            <ComposedChart
              width={500}
              height={400}
              data={data}
              margin={{
                top: 20,
                right: 20,
                bottom: 20,
                left: 20,
              }}
            >
              <CartesianGrid stroke="var(--color-border)" />
              <XAxis
                dataKey="dateweek"
                tickLine={false}
                tickMargin={0}
                axisLine={false}
                label={{ value: 'Week Start Date', position: 'insideBottom', offset: 0 }}
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                }}
              />
              <YAxis
                yAxisId="left"
                orientation="left"
                tickLine={false}
                tickMargin={0}
                axisLine={false}
                label={{ value: 'HPW', position: 'insideLeft', angle: -90 }}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tickLine={false}
                tickMargin={0}
                axisLine={false}
                label={{
                  value: 'Fill Rate %',
                  position: 'insideRight',
                  angle: 90,
                }}
              />
              <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" hideLabel />} />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar yAxisId="left" dataKey="total" fill="var(--chart-2)" radius={8} isAnimationActive={false} />
              <Line
                yAxisId="right"
                dataKey="fillrate"
                type="natural"
                stroke="var(--chart-1)"
                strokeWidth={4}
                dot={true}
                z={100}
                isAnimationActive={false}
              />
              <Line
                yAxisId="right"
                dataKey="nbotpc"
                type="natural"
                stroke="var(--chart-3)"
                strokeWidth={4}
                dot={true}
                z={100}
                isAnimationActive={false}
              />
            </ComposedChart>
          </ChartContainer>
        ) : (
          <NoDataFound />
        )}
      </CardContent>
    </Card>
  );
}
