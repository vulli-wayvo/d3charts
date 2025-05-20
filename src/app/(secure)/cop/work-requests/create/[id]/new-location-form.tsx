// src/app/work-requests/create/location-step.tsx
'use client';
import { ComboboxInput, InputShell, TextInput } from '@/components/core/page/fields';
import { useCurrentRow } from '@/components/core/hooks/useStoreHooks';
import type { Store } from '@/lib/core/common/types/Store';
import type { COPLocations, Region } from '@/lib/common/ds/types/cop/COPLocations';
import { StateCombobox } from '@/components/us-states-combobox';

type RegionOption = { value: string };

const regions: RegionOption[] = [
  { value: 'West' },
  { value: 'Northeast' },
  { value: 'Central South' },
  { value: 'All Regions' },
];

export function NewLocationForm({ store }: { store: Store<COPLocations> }) {
  const row = useCurrentRow(store);

  if (!row) return null;

  return (
    <div className="grid gap-4 py-4">
      <div className="grid grid-cols-2 items-start gap-4">
        <TextInput
          value={row.storeNumber ?? ''}
          onChange={(value) => store.setValue('storeNumber', value)}
          label="Store Number"
          labelOnTop
          helpText="Your internal reference number for this location"
          placeholder="Enter store number"
          required
        />
        <ComboboxInput
          value={row.region ?? ''}
          onSelect={(value) => store.setValue('region', value as Region)}
          label="Region"
          labelOnTop
          required
          options={regions}
          getLabel={(option) => option.value}
          getValue={(option) => option.value}
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <TextInput
          value={row.addressLine1 ?? ''}
          onChange={(value) => store.setValue('addressLine1', value)}
          label="Address Line 1"
          labelOnTop
          placeholder="Enter street address"
          required
        />
        <TextInput
          value={row.addressLine2 ?? ''}
          onChange={(value) => store.setValue('addressLine2', value)}
          label="Address Line 2"
          labelOnTop
          placeholder="Apt, suite, or unit number (optional)"
        />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <TextInput
          placeholder="Enter city"
          value={row.city ?? ''}
          onChange={(value) => store.setValue('city', value)}
          label="City"
          labelOnTop
          required
        />
        <InputShell label="State" labelOnTop required>
          {({ id, required, disabled }) => {
            return (
              <StateCombobox
                value={row.stateProvince ?? ''}
                onChange={(value) => store.setValue('stateProvince', value)}
                id={id}
                required={required}
                disabled={disabled}
              />
            );
          }}
        </InputShell>
        <TextInput
          value={row.zipPostalCode ?? ''}
          onChange={(value) => store.setValue('zipPostalCode', value)}
          label="Zip Code"
          labelOnTop
          placeholder="Enter zip code"
          required
        />
      </div>
    </div>
  );
}
