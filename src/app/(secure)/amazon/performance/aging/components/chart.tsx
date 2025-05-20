/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import type { ARAgingChartData } from '../data';
import { Bar, BarChart, CartesianGrid, XAxis } from 'recharts';
import { Card, CardContent } from '@/components/ui/card';
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const pivotData = (data: ARAgingChartData[]) => {
  const map: Record<string, Record<string, number | string>> = {};

  data.forEach(({ region, label, value }) => {
    if (!map[region]) map[region] = { region };
    map[region][label] = value;
  });

  return Object.values(map);
};

export default function ARAgingChart({ data }: { data: ARAgingChartData[] }) {
  const chartData = pivotData(data);
  // unique labels
  const labels = [...new Set(data.map((item) => item.label))];
  const config = labels.reduce((acc, label, index) => {
    acc[label] = {
      label: label,
      color: `var(--chart-${index + 1})`,
    };
    return acc;
  }, {} as ChartConfig);

  return (
    <Card className="flex-1">
      <CardContent className="h-full">
        <ChartContainer className="h-full w-full" config={config}>
          <BarChart accessibilityLayer data={chartData}>
            <CartesianGrid vertical={false} />
            <XAxis dataKey="region" tickLine={false} tickMargin={10} axisLine={false} />
            <ChartTooltip content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} />
            {labels.map((label, index) => (
              <Bar dataKey={label} stackId="a" fill={`var(--chart-${index + 1})`} />
            ))}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
