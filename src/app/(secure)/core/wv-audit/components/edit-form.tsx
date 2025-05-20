import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { DateInput, NumberInput, TextInput } from '@/components/core/page/fields';
import type { Audit } from '@/lib/common/ds/types/core/Audit';
import type { Store } from '@/lib/core/common/types/Store';

export default function WVAuditEditForm({ store }: { store: Store<Audit> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.attributeCode ?? ''}
        onChange={(value) => store.setValue('attributeCode', value)}
        label="Attribute Code"
      />
      <NumberInput
        value={row.auditId ?? undefined}
        onChange={(value) => store.setValue('auditId', value)}
        label="Audit Id"
      />
      <TextInput
        value={row.datasourceId ?? ''}
        onChange={(value) => store.setValue('datasourceId', value)}
        label="Datasource Id"
      />
      <TextInput
        value={row.newClobValue ?? ''}
        onChange={(value) => store.setValue('newClobValue', value)}
        label="New Clob Value"
      />
      <DateInput
        value={row.newDatetimeValue ?? ''}
        onChange={(value) => store.setValue('newDatetimeValue', value)}
        label="New Datetime Value"
      />
      <NumberInput
        value={row.newDoubleValue ?? undefined}
        onChange={(value) => store.setValue('newDoubleValue', value)}
        label="New Double Value"
      />
      <TextInput
        value={row.newStringValue ?? ''}
        onChange={(value) => store.setValue('newStringValue', value)}
        label="New String Value"
      />
      <TextInput
        value={row.oldClobValue ?? ''}
        onChange={(value) => store.setValue('oldClobValue', value)}
        label="Old Clob Value"
      />
      <DateInput
        value={row.oldDatetimeValue ?? ''}
        onChange={(value) => store.setValue('oldDatetimeValue', value)}
        label="Old Datetime Value"
      />
      <NumberInput
        value={row.oldDoubleValue ?? undefined}
        onChange={(value) => store.setValue('oldDoubleValue', value)}
        label="Old Double Value"
      />
      <TextInput
        value={row.oldStringValue ?? ''}
        onChange={(value) => store.setValue('oldStringValue', value)}
        label="Old String Value"
      />
      <TextInput value={row.pkValue ?? ''} onChange={(value) => store.setValue('pkValue', value)} label="Pk Value" />
      <TextInput
        value={row.valueType ?? ''}
        onChange={(value) => store.setValue('valueType', value)}
        label="Value Type"
      />
    </div>
  );
}
