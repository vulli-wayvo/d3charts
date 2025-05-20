import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { NumberInput, TextInput } from '@/components/core/page/fields';
import type { COPWorkRequestDocuments } from '@/lib/common/ds/types/cop/COPWorkRequestDocuments';
import type { Store } from '@/lib/core/common/types/Store';

export default function COPWorkRequestDocumentsEditForm({ store }: { store: Store<COPWorkRequestDocuments> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.documentId ?? ''}
        onChange={(value) => store.setValue('documentId', value)}
        label="Document Id"
      />
      <TextInput
        value={row.documentType ?? ''}
        onChange={(value) => store.setValue('documentType', value)}
        label="Document Type"
      />
      <TextInput value={row.fileName ?? ''} onChange={(value) => store.setValue('fileName', value)} label="File Name" />
      <TextInput value={row.filePath ?? ''} onChange={(value) => store.setValue('filePath', value)} label="File Path" />
      <NumberInput
        value={row.fileSize ?? undefined}
        onChange={(value) => store.setValue('fileSize', value)}
        label="File Size"
      />
      <TextInput value={row.fileType ?? ''} onChange={(value) => store.setValue('fileType', value)} label="File Type" />
      <TextInput
        value={row.workRequestId ?? ''}
        onChange={(value) => store.setValue('workRequestId', value)}
        label="Work Request Id"
      />
    </div>
  );
}
