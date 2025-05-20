import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { DateInput, TextInput } from '@/components/core/page/fields';
import type { COPClients } from '@/lib/common/ds/types/cop/COPClients';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPClientsEditForm({ store }: { store: Store<COPClients> }) {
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
      <TextInput value={row.clientId ?? ''} onChange={(value) => store.setValue('clientId', value)} label="Client Id" />
      <TextInput
        value={row.clientName ?? ''}
        onChange={(value) => store.setValue('clientName', value)}
        label="Client Name"
      />
      <DateInput
        value={row.deactivationDate ?? ''}
        onChange={(value) => store.setValue('deactivationDate', value)}
        label="Deactivation Date"
      />
      <TextInput
        value={row.docusignId ?? ''}
        onChange={(value) => store.setValue('docusignId', value)}
        label="Docusign Id"
      />
      <TextInput
        value={row.netsuiteId ?? ''}
        onChange={(value) => store.setValue('netsuiteId', value)}
        label="Netsuite Id"
      />
      <TextInput
        value={row.netsuiteProjectId ?? ''}
        onChange={(value) => store.setValue('netsuiteProjectId', value)}
        label="Netsuite Project Id"
      />
      <DateInput
        value={row.reactivationDate ?? ''}
        onChange={(value) => store.setValue('reactivationDate', value)}
        label="Reactivation Date"
      />
      <TextInput
        value={row.tracktikClientId ?? ''}
        onChange={(value) => store.setValue('tracktikClientId', value)}
        label="Tracktik Client Id"
      />
      <TextInput
        value={row.ukgClientId ?? ''}
        onChange={(value) => store.setValue('ukgClientId', value)}
        label="Ukg Client Id"
      />
      <TextInput
        value={row.ukgCustomerNumber ?? ''}
        onChange={(value) => store.setValue('ukgCustomerNumber', value)}
        label="Ukg Customer Number"
      />
      <TextInput value={row.ukgName ?? ''} onChange={(value) => store.setValue('ukgName', value)} label="Ukg Name" />
    </div>
  );
}
