import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { TextInput } from '@/components/core/page/fields';
import type { COPWorkRequestLocations } from '@/lib/common/ds/types/cop/COPWorkRequestLocations';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPWorkRequestLocationsEditForm({ store }: { store: Store<COPWorkRequestLocations> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.locationId ?? ''}
        onChange={(value) => store.setValue('locationId', value)}
        label="Location Id"
      />
      <TextInput
        value={row.workRequestId ?? ''}
        onChange={(value) => store.setValue('workRequestId', value)}
        label="Work Request Id"
      />
      <TextInput
        value={row.workRequestLocationId ?? ''}
        onChange={(value) => store.setValue('workRequestLocationId', value)}
        label="Work Request Location Id"
      />
    </div>
  );
}
