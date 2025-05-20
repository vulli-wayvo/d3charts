import { camelCase, startCase } from 'lodash-es';
import type { State } from '../../types';

export default ({ dsName }: State) => {
  const dsTitle = startCase(camelCase(dsName));
  return `/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { PieChart, Pie, Cell } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import type { ${dsName}ChartData } from '../data';
import { formatNumber } from '@/components/core/utils/formatCurrency';
import NoDataFound from '@/components/core/common/NoDataFound';

const CHART_CONFIG = {} satisfies ChartConfig;

export default function ${dsName}Chart({ data }: { data: ${dsName}ChartData[] }) {
  return (
    <Card className="flex-2">
      <CardHeader>
        <CardTitle className="flex items-center justify-between gap-2">${dsTitle}</CardTitle>
      </CardHeader>
      <CardContent>
        {data.length > 0 ? (
          <ChartContainer config={CHART_CONFIG}>
            <PieChart>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent valueFormatter={(value) => formatNumber(value)} />}
              />
              <Pie
                data={data}
                dataKey="value"
                nameKey="label"
                innerRadius={60}
                fill="var(--chart-1)"
                label={({ value }) => formatNumber(value)}
                labelLine={false}
                paddingAngle={2}
                isAnimationActive={false}
              >
                {data.map((row, index) => (
                  <Cell key={row.label} fill={\`var(--chart-\${(index % 5) + 1})\`} />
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
}`;
};
