import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { BooleanInput, TextInput } from '@/components/core/page/fields';
import type { COPLocations, Region } from '@/lib/common/ds/types/cop/COPLocations';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPLocationsEditForm({ store }: { store: Store<COPLocations> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.addressLine1 ?? ''}
        onChange={(value) => store.setValue('addressLine1', value)}
        label="Address Line 1"
      />
      <TextInput
        value={row.addressLine2 ?? ''}
        onChange={(value) => store.setValue('addressLine2', value)}
        label="Address Line 2"
      />
      <TextInput
        value={row.alternateStateCode ?? ''}
        onChange={(value) => store.setValue('alternateStateCode', value)}
        label="Alternate State Code"
      />
      <TextInput value={row.city ?? ''} onChange={(value) => store.setValue('city', value)} label="City" />
      <TextInput value={row.clientId ?? ''} onChange={(value) => store.setValue('clientId', value)} label="Client Id" />
      <BooleanInput
        value={row.isGeofenced ?? false}
        onChange={(value) => store.setValue('isGeofenced', value)}
        label="Is Geofenced"
      />
      <TextInput
        value={row.locationId ?? ''}
        onChange={(value) => store.setValue('locationId', value)}
        label="Location Id"
      />
      <TextInput
        value={row.region ?? ''}
        onChange={(value) => store.setValue('region', value as Region)}
        label="Region"
      />
      <TextInput
        value={row.stateProvince ?? ''}
        onChange={(value) => store.setValue('stateProvince', value)}
        label="State Province"
      />
      <TextInput
        value={row.storeNumber ?? ''}
        onChange={(value) => store.setValue('storeNumber', value)}
        label="Store Number"
      />
      <TextInput
        value={row.tracktikSiteId ?? ''}
        onChange={(value) => store.setValue('tracktikSiteId', value)}
        label="Tracktik Site Id"
      />
      <TextInput
        value={row.ukgSiteId ?? ''}
        onChange={(value) => store.setValue('ukgSiteId', value)}
        label="Ukg Site Id"
      />
      <TextInput
        value={row.zipPostalCode ?? ''}
        onChange={(value) => store.setValue('zipPostalCode', value)}
        label="Zip Postal Code"
      />
    </div>
  );
}
