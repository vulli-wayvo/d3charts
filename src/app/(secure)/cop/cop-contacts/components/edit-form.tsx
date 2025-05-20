import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { BooleanInput, TextInput } from '@/components/core/page/fields';
import type { COPContacts } from '@/lib/common/ds/types/cop/COPContacts';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPContactsEditForm({ store }: { store: Store<COPContacts> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.accountStatus ?? ''}
        onChange={(value) => store.setValue('accountStatus', value)}
        label="Account Status"
      />
      <TextInput
        value={row.contactId ?? ''}
        onChange={(value) => store.setValue('contactId', value)}
        label="Contact Id"
      />
      <TextInput
        value={row.contactType ?? ''}
        onChange={(value) => store.setValue('contactType', value)}
        label="Contact Type"
      />
      <TextInput value={row.email ?? ''} onChange={(value) => store.setValue('email', value)} label="Email" />
      <TextInput
        value={row.firstName ?? ''}
        onChange={(value) => store.setValue('firstName', value)}
        label="First Name"
      />
      <BooleanInput
        value={row.isPrimaryContact ?? false}
        onChange={(value) => store.setValue('isPrimaryContact', value)}
        label="Is Primary Contact"
      />
      <TextInput value={row.lastName ?? ''} onChange={(value) => store.setValue('lastName', value)} label="Last Name" />
      <TextInput
        value={row.phoneNumber ?? ''}
        onChange={(value) => store.setValue('phoneNumber', value)}
        label="Phone Number"
      />
      <TextInput
        value={row.referenceId ?? ''}
        onChange={(value) => store.setValue('referenceId', value)}
        label="Reference Id"
      />
      <TextInput
        value={row.referenceType ?? ''}
        onChange={(value) => store.setValue('referenceType', value)}
        label="Reference Type"
      />
    </div>
  );
}
