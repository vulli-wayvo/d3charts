'use client';
import { PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { GeneralOnboardingData } from './data';
import NoDataFound from '@/components/core/common/NoDataFound';

const CHART_CONFIG = {} satisfies ChartConfig;

export default function GeneralOnboardingChart({ data }: { data: GeneralOnboardingData[] }) {
  return (
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle>General Onboarding Training</CardTitle>
      </CardHeader>
      <CardContent>
        {data.filter((row) => row.total > 0).length > 0 ? (
          <ChartContainer config={CHART_CONFIG}>
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
              <Pie
                data={data}
                dataKey="total"
                nameKey="state"
                innerRadius={60}
                fill="var(--chart-1)"
                label={({ value, name }) => `${name}: ${value}`}
                labelLine={false}
                isAnimationActive={false}
              >
                {data.map((row, index) => (
                  <Cell key={row.state} fill={`var(--chart-${(index % 5) + 1})`} />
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
