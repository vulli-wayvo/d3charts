import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { DateInput, TextInput } from '@/components/core/page/fields';
import type { Roles } from '@/lib/common/ds/types/core/Roles';
import type { Store } from '@/lib/core/common/types/Store';

export default function EditForm({ store }: { store: Store<Roles> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.description ?? ''}
        onChange={(value) => store.setValue('description', value)}
        label="Description"
      />
      <DateInput value={row.endDate ?? ''} onChange={(value) => store.setValue('endDate', value)} label="End Date" />
      <TextInput value={row.roleCode ?? ''} onChange={(value) => store.setValue('roleCode', value)} label="Role Code" />
      <TextInput value={row.roleName ?? ''} onChange={(value) => store.setValue('roleName', value)} label="Role Name" />
      <DateInput
        value={row.startDate ?? ''}
        onChange={(value) => store.setValue('startDate', value)}
        label="Start Date"
      />
    </div>
  );
}
