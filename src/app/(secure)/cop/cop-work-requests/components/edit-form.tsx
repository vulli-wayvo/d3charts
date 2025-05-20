import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { BooleanInput, DateInput, NumberInput, TextInput } from '@/components/core/page/fields';
import type {
  COPWorkRequests,
  GuardType,
  WorkDuration,
  WorkRequestStatus,
} from '@/lib/common/ds/types/cop/COPWorkRequests';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPWorkRequestsEditForm({ store }: { store: Store<COPWorkRequests> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <NumberInput
        value={row.affiliateBillRate ?? undefined}
        onChange={(value) => store.setValue('affiliateBillRate', value)}
        label="Affiliate Bill Rate"
      />
      <TextInput
        value={row.affiliateId ?? ''}
        onChange={(value) => store.setValue('affiliateId', value)}
        label="Affiliate Id"
      />
      <NumberInput
        value={row.clientBillRate ?? undefined}
        onChange={(value) => store.setValue('clientBillRate', value)}
        label="Client Bill Rate"
      />
      <TextInput value={row.clientId ?? ''} onChange={(value) => store.setValue('clientId', value)} label="Client Id" />
      <DateInput value={row.endDate ?? ''} onChange={(value) => store.setValue('endDate', value)} label="End Date" />
      <TextInput
        value={row.guardTypeId ?? ''}
        onChange={(value) => store.setValue('guardTypeId', value as GuardType)}
        label="Guard Type Id"
      />
      <BooleanInput
        value={row.includesHoliday ?? false}
        onChange={(value) => store.setValue('includesHoliday', value)}
        label="Includes Holiday"
      />
      <TextInput
        value={row.locationId ?? ''}
        onChange={(value) => store.setValue('locationId', value)}
        label="Location Id"
      />
      <DateInput
        value={row.startDate ?? ''}
        onChange={(value) => store.setValue('startDate', value)}
        label="Start Date"
      />
      <TextInput
        value={row.status ?? ''}
        onChange={(value) => store.setValue('status', value as WorkRequestStatus)}
        label="Status"
      />
      <NumberInput
        value={row.totalGuardsRequired ?? undefined}
        onChange={(value) => store.setValue('totalGuardsRequired', value)}
        label="Total Guards Required"
      />
      <TextInput
        value={row.workDuration ?? ''}
        onChange={(value) => store.setValue('workDuration', value as WorkDuration)}
        label="Work Duration"
      />
      <TextInput
        value={row.workRequestId ?? ''}
        onChange={(value) => store.setValue('workRequestId', value)}
        label="Work Request Id"
      />
    </div>
  );
}
