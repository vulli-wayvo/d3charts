'use client';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { ExternalLink, MoreHorizontal, Filter, Info } from 'lucide-react';
import type { ReactNode } from 'react';

const glossaryItems: GlossaryItemType[] = [
  {
    term: 'Avg. HPW',
    definition: 'Average Hours Per Week',
  },
  {
    term: 'Avg. Fill Rate',
    definition: 'Average Fill Rate Percentage',
  },
  {
    term: 'ATPW',
    definition: 'Average Tours Per Week',
  },
  {
    term: 'Drill Down Icon -',
    definition:
      'Click on the Icon in the top right of any widget to navigate to the Drill Down of detailed information for that module.',
    icon: <ExternalLink className="h-4 w-4" />,
  },
  {
    term: '3 Dot Icon -',
    definition:
      'Additionally, to the drill down icons, this is the navigation menu to get to the detailed information pages.',
    icon: <MoreHorizontal className="h-4 w-4" />,
  },
  {
    term: 'Filter Icon -',
    definition: 'This is the global filter that affects all visualization and data besides how you see AR Aging.',
    icon: <Filter className="h-4 w-4" />,
  },
  {
    term: 'Key Performance Indicators – Located Top Center',
    definition:
      'This shows the Average Hours Per Week, the Average Fill Rate, and the Average Tour Inspections Per Week based on the time frame in which is filtered to.',
  },
  {
    term: 'Performance Overview Section',
    definition:
      'The Columns show Hours Per Week (HPW) in a weekly format with respect to the left axis. Fill Rate % is seen by the top trendline and Non-Billable Overtime Percentage (NBOT%) is seen by the bottom trendline, both with respect to the right axis of percentage. Hover over the columns or trendlines to see the values for those KPIs.',
  },
  {
    term: 'Locations Interactive Map',
    definition:
      "Besides displaying all Lowe's Logistics locations, clicking on a State or location acts as a filter that changes the Control Center data to that specific State or location. Region filter can be applied by clicking on the Regions (West, north and South).",
  },
  {
    term: 'General Onboarding Training',
    definition:
      'Shows integer value and percentage of employees that have completed vs. not completed General Onboarding Training.',
  },
  {
    term: 'Top 5 Incidents',
    definition: 'Top 5 Highest Frequency Incident Report Types and how many occurrences.',
  },
  {
    term: 'CTPAT by Region',
    definition: 'How many CTPAT Reports by Region',
  },
  {
    term: 'Tour(s) Inspections',
    definition:
      "Amount and Percentage of Tour Inspections by Status' Complete, Justified, and Incomplete along with Tour Inspections performed by Region, and lastly, Tour Inspections completed by type and categorized by Daily, Weekly, and Monthly Cadence.",
  },
  {
    term: 'Spend',
    definition: 'Total Spend by category and respective to the Global Filter.',
  },
  {
    term: 'AR Aging',
    definition:
      'Accounts Receivable Aging Report that shows unpaid invoices along with their aging in days. This metric does not react to the Date Range filter but starts on the fiscal year of February 1.',
  },
];

interface GlossaryItemType {
  term: string;
  definition: string;
  icon?: ReactNode;
}

function GlossaryItem({ term, definition, icon }: GlossaryItemType) {
  return (
    <div>
      <h3 className="flex items-center gap-1 font-bold text-white">
        {term} {icon && <span>{icon}</span>}
      </h3>
      <p className="text-zinc-300">{definition}</p>
    </div>
  );
}

export default function GlossaryIcon() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon">
          <Info />
        </Button>
      </DialogTrigger>
      <DialogContent className="flex max-h-[600px] max-w-2xl flex-col overflow-y-auto border-zinc-700 bg-zinc-800 text-white">
        <DialogHeader>
          <DialogTitle className="text-white text-xl">Glossary</DialogTitle>
        </DialogHeader>
        <div className="flex-1 space-y-6 overflow-y-auto text-sm">
          {glossaryItems.map((item) => (
            <GlossaryItem key={item.term} {...item} />
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
