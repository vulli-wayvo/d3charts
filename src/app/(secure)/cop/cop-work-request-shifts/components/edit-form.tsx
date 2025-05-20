import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { BooleanInput, DateInput, TimeInput, NumberInput, TextInput } from '@/components/core/page/fields';
import type { COPWorkRequestShifts } from '@/lib/common/ds/types/cop/COPWorkRequestShifts';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPWorkRequestShiftsEditForm({ store: shiftStore }: { store: Store<COPWorkRequestShifts> }) {
  const row = useCurrentRowSync(shiftStore);
  if (!row || !shiftStore) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <NumberInput
        value={row.affiliateBillRate ?? undefined}
        onChange={(value) => shiftStore.setValue('affiliateBillRate', value)}
        label="Affiliate Bill Rate"
      />
      <NumberInput
        value={row.clientBillRate ?? undefined}
        onChange={(value) => shiftStore.setValue('clientBillRate', value)}
        label="Client Bill Rate"
      />
      <TextInput
        value={row.dayOfWeek ?? ''}
        onChange={(value) => shiftStore.setValue('dayOfWeek', value)}
        label="Day Of Week"
      />
      <TimeInput
        value={row.endTime ?? ''}
        onChange={(value) => shiftStore.setValue('endTime', value)}
        label="End Time"
      />
      <NumberInput
        value={row.guardsRequired ?? undefined}
        onChange={(value) => shiftStore.setValue('guardsRequired', value)}
        label="Guards Required"
      />
      <BooleanInput
        value={row.isHolidayShift ?? false}
        onChange={(value) => shiftStore.setValue('isHolidayShift', value)}
        label="Is Holiday Shift"
      />
      <DateInput
        value={row.shiftDate ?? ''}
        onChange={(value) => shiftStore.setValue('shiftDate', value)}
        label="Shift Date"
      />
      <TextInput
        value={row.shiftId ?? ''}
        onChange={(value) => shiftStore.setValue('shiftId', value)}
        label="Shift Id"
      />
      <TimeInput
        value={row.startTime ?? ''}
        onChange={(value) => shiftStore.setValue('startTime', value)}
        label="Start Time"
      />
      <TextInput
        value={row.workRequestId ?? ''}
        onChange={(value) => shiftStore.setValue('workRequestId', value)}
        label="Work Request Id"
      />
    </div>
  );
}
