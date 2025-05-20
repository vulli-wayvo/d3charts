import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { NumberInput, TextInput } from '@/components/core/page/fields';
import type { COPGuardTypes } from '@/lib/common/ds/types/cop/COPGuardTypes';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPGuardTypesEditForm({ store }: { store: Store<COPGuardTypes> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <NumberInput
        value={row.baseHourlyRate ?? undefined}
        onChange={(value) => store.setValue('baseHourlyRate', value)}
        label="Base Hourly Rate"
      />
      <TextInput
        value={row.description ?? ''}
        onChange={(value) => store.setValue('description', value)}
        label="Description"
      />
      <TextInput
        value={row.guardTypeId ?? ''}
        onChange={(value) => store.setValue('guardTypeId', value)}
        label="Guard Type Id"
      />
      <NumberInput
        value={row.holidayRateMultiplier ?? undefined}
        onChange={(value) => store.setValue('holidayRateMultiplier', value)}
        label="Holiday Rate Multiplier"
      />
      <TextInput value={row.name ?? ''} onChange={(value) => store.setValue('name', value)} label="Name" />
      <NumberInput
        value={row.overtimeMultiplier ?? undefined}
        onChange={(value) => store.setValue('overtimeMultiplier', value)}
        label="Overtime Multiplier"
      />
    </div>
  );
}
