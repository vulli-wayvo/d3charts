'use client';
import { PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { SpendData } from './data';
import { formatCurrency, formatCompactUSD } from '@/components/core/utils/formatCurrency';
import { Button } from '@/components/ui/button';
import { ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useSearchParams } from 'next/navigation';
import NoDataFound from '@/components/core/common/NoDataFound';

const CHART_CONFIG = {} satisfies ChartConfig;

export default function SpendChart({ data }: { data: SpendData[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sum = data.reduce((acc, row) => acc + row.value, 0);

  return (
    <Card className="h-full w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">
          Spend
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              router.push(`/amazon/performance/spend?${searchParams.toString()}`);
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
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent valueFormatter={(value) => formatCurrency(value, 0)} />}
              />
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={60}
                fill="var(--chart-1)"
                label={({ value }) => (value / sum < 0.01 ? null : formatCompactUSD(value))}
                labelLine={false}
                paddingAngle={2}
                isAnimationActive={false}
              >
                {data.map((row, index) => (
                  <Cell key={row.name} fill={`var(--chart-${(index % 5) + 1})`} />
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
