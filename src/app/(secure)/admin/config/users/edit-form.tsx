import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { BooleanInput, DateInput, NumberInput, TextInput } from '@/components/core/page/fields';
import type { Users } from '@/lib/common/ds/types/core/Users';
import type { Store } from '@/lib/core/common/types/Store';

export default function EditForm({ store }: { store: Store<Users> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput value={row.apiKey ?? ''} onChange={(value) => store.setValue('apiKey', value)} label="Api Key" />
      <TextInput
        value={row.displayName ?? ''}
        onChange={(value) => store.setValue('displayName', value)}
        label="Display Name"
      />
      <TextInput value={row.email ?? ''} onChange={(value) => store.setValue('email', value)} label="Email" />
      <DateInput value={row.endDate ?? ''} onChange={(value) => store.setValue('endDate', value)} label="End Date" />
      <NumberInput
        value={row.failedLoginAttempts ?? undefined}
        onChange={(value) => store.setValue('failedLoginAttempts', value)}
        label="Failed Login Attempts"
      />
      <TextInput
        value={row.ipAddress ?? ''}
        onChange={(value) => store.setValue('ipAddress', value)}
        label="Ip Address"
      />
      <DateInput
        value={row.lastFailedLogin ?? ''}
        onChange={(value) => store.setValue('lastFailedLogin', value)}
        label="Last Failed Login"
      />
      <TextInput
        value={row.lastFailedLoginIpAddress ?? ''}
        onChange={(value) => store.setValue('lastFailedLoginIpAddress', value)}
        label="Last Failed Login Ip Address"
      />
      <DateInput
        value={row.lastLogin ?? ''}
        onChange={(value) => store.setValue('lastLogin', value)}
        label="Last Login"
      />
      <TextInput
        value={row.locationName ?? ''}
        onChange={(value) => store.setValue('locationName', value)}
        label="Location Name"
      />
      <BooleanInput value={row.locked ?? false} onChange={(value) => store.setValue('locked', value)} label="Locked" />
      <TextInput value={row.picture ?? ''} onChange={(value) => store.setValue('picture', value)} label="Picture" />
      {/* Ignored column settings of type jsonb! */}

      <DateInput
        value={row.startDate ?? ''}
        onChange={(value) => store.setValue('startDate', value)}
        label="Start Date"
      />
      <NumberInput
        value={row.userId ?? undefined}
        onChange={(value) => store.setValue('userId', value)}
        label="User Id"
      />
      <TextInput value={row.userName ?? ''} onChange={(value) => store.setValue('userName', value)} label="User Name" />
    </div>
  );
}
