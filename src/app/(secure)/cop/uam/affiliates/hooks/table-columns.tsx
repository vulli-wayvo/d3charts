'use client';

import HeaderCell from '@/components/core/table/header-cell';
import { useClientSession } from '@/components/core/session-context';
import TableCell from '@/components/core/table/table-cell';
import { useRowValue } from '@/components/core/hooks/useStoreHooks';
import type { Store } from '@/lib/core/common/types/Store';
import type { AccessorKeyColumnDef, CellContext } from '@tanstack/react-table';
import { useMemo } from 'react';
import { CheckCircle2, XCircle, AlertCircle, Shield, Mail } from 'lucide-react';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

function PrimaryContactCell(
  props: CellContext<COPAffiliateDetailsV, unknown> & { store: Store<COPAffiliateDetailsV> },
) {
  const { row, store } = props;
  const name = useRowValue(store, row.id, 'primaryContactName');
  const email = useRowValue(store, row.id, 'primaryContactEmail');

  if (!name && !email) return <span className="text-muted-foreground text-sm">No contact info</span>;

  return (
    <div className="flex flex-col ps-2">
      <span className="font-medium text-sm">{name || 'Unknown'}</span>
      {email && (
        <a href={`mailto:${email}`} className="flex items-center gap-1 text-blue-500 text-xs hover:text-blue-700">
          <Mail className="h-3 w-3" />
          {email}
        </a>
      )}
    </div>
  );
}

function GuardTypesCell(props: CellContext<COPAffiliateDetailsV, unknown> & { store: Store<COPAffiliateDetailsV> }) {
  const { row, store } = props;
  const guardTypes = useRowValue(store, row.id, 'supportedGuardTypes');

  if (!guardTypes) return <span className="text-muted-foreground text-sm">No guard types</span>;

  const types = guardTypes.split(',').map((type) => type.trim());
  const count = types.length;

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-md bg-blue-50 px-2 py-1">
              <Shield className="h-4 w-4 text-blue-500" />
              <span className="font-medium text-blue-700 text-sm">
                {count} {count === 1 ? 'type' : 'types'}
              </span>
            </div>
          </div>
        </TooltipTrigger>
        <TooltipContent>
          <div className="flex flex-col gap-1">
            {types.map((type) => (
              <div key={type} className="flex items-center gap-2">
                <Shield className="h-3 w-3 text-blue-500" />
                <span className="text-xs">{type}</span>
              </div>
            ))}
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function StatusCell(props: CellContext<COPAffiliateDetailsV, unknown> & { store: Store<COPAffiliateDetailsV> }) {
  const { row, store } = props;
  const status = useRowValue(store, row.id, 'accountStatus') ?? null;

  const getStatusConfig = (status: string | null) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return {
          icon: CheckCircle2,
          color: 'text-green-500',
          bgColor: 'bg-green-50',
        };
      case 'inactive':
        return {
          icon: XCircle,
          color: 'text-red-500',
          bgColor: 'bg-red-50',
        };
      default:
        return {
          icon: AlertCircle,
          color: 'text-yellow-500',
          bgColor: 'bg-yellow-50',
        };
    }
  };

  const config = getStatusConfig(status);
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-2">
      <div className={`flex items-center gap-2 rounded-full px-2 py-1 ${config.bgColor}`}>
        <Icon className={`h-4 w-4 ${config.color}`} />
        <span className={`font-medium text-sm ${config.color}`}>
          {status ? status.charAt(0).toUpperCase() + status.slice(1) : 'Unknown'}
        </span>
      </div>
    </div>
  );
}

// Custom cell to show bid success ratio with visual indicator
function BidSuccessCell(props: CellContext<COPAffiliateDetailsV, unknown> & { store: Store<COPAffiliateDetailsV> }) {
  const { row, store } = props;
  const successful = useRowValue(store, row.id, 'successfulWorkRequestsBid') || 0;
  const total = useRowValue(store, row.id, 'totalWorkRequestsBid') || 0;
  const rate = useRowValue(store, row.id, 'bidAcceptanceRate') || 0;

  return (
    <div className="flex items-center gap-2">
      <div className="flex flex-col px-2">
        <span className="font-medium text-sm">{rate.toFixed(1)}%</span>
        <span className="text-muted-foreground text-xs">
          {successful} / {total} bids
        </span>
      </div>
      <div className="h-2 w-16 rounded-full bg-gray-200">
        <div className="h-full rounded-full bg-green-500" style={{ width: `${Math.min(rate, 100)}%` }} />
      </div>
    </div>
  );
}

export default function useCOPAffiliatesTableColumns(
  store: Store<COPAffiliateDetailsV>,
): AccessorKeyColumnDef<COPAffiliateDetailsV>[] {
  const session = useClientSession();
  const roles = session?.roles;
  return useMemo(() => {
    if (!roles) {
      return [];
    }
    // customize columns based on roles etc.
    const columns: AccessorKeyColumnDef<COPAffiliateDetailsV>[] = [
      {
        accessorKey: 'affiliateName',
        meta: {
          label: 'Affiliate Name',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="affiliateName" title="Affiliate Name" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="affiliateName" {...props} />,
      },
      {
        accessorKey: 'supportedGuardTypes',
        meta: {
          label: 'Supported Guard Types',
        },
        size: 250,
        header: (props) => {
          return (
            <HeaderCell
              {...props}
              type="Text"
              store={store}
              accessorKey="supportedGuardTypes"
              title="Supported Guard Types"
            />
          );
        },
        cell: (props) => <GuardTypesCell store={store} {...props} />,
      },
      {
        accessorKey: 'primaryContactName',
        meta: {
          label: 'Primary Contact',
        },
        size: 250,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="primaryContactName" title="Primary Contact" />
          );
        },
        cell: (props) => <PrimaryContactCell store={store} {...props} />,
      },
      {
        accessorKey: 'totalContacts',
        meta: {
          label: 'Total Contacts',
        },
        size: 200,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="totalContacts" title="Total Contacts" />;
        },
        cell: (props) => <TableCell type="Text" attributeCode="totalContacts" {...props} />,
      },
      {
        accessorKey: 'bidAcceptanceRate',
        meta: {
          label: 'Bid Success Rate',
        },
        size: 250,
        header: (props) => {
          return (
            <HeaderCell {...props} type="Text" store={store} accessorKey="bidAcceptanceRate" title="Bid Success Rate" />
          );
        },
        cell: (props) => <BidSuccessCell store={store} {...props} />,
      },
      {
        accessorKey: 'accountStatus',
        meta: {
          label: 'Account Status',
        },
        size: 100,
        header: (props) => {
          return <HeaderCell {...props} type="Text" store={store} accessorKey="accountStatus" title="Account Status" />;
        },
        cell: (props) => <StatusCell store={store} {...props} />,
      },
    ];
    return columns;
  }, [roles, store]);
}
