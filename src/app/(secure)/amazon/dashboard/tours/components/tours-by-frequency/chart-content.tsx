'use client';
import { PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { ToursByFrequencyData } from './data';
import NoDataFound from '@/components/core/common/NoDataFound';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';

const CHART_CONFIG = {} satisfies ChartConfig;

export default function ToursByFrequencyChart({ data }: { data: ToursByFrequencyData[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();

  return (
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          Tours by Frequency
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              router.push(`/amazon/tours/frequency?${searchParams.toString()}`);
            }}
          >
            <ExternalLink className="h-4 w-4" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {data.filter((row) => row.value > 0).length > 0 ? (
          <ChartContainer config={CHART_CONFIG}>
            <PieChart>
              <ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
              <Pie
                data={data}
                dataKey="value"
                nameKey="label"
                innerRadius={60}
                fill="var(--chart-1)"
                label={({ value, name }) => `${name}: ${value}`}
                labelLine={false}
                isAnimationActive={false}
              >
                {data.map((row, index) => (
                  <Cell key={row.label} fill={`var(--chart-${(index % 5) + 1})`} />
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
