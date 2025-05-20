import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { NumberInput, TextInput, YNInput } from '@/components/core/page/fields';
import type { Store } from '@/lib/core/common/types/Store';
import type { COPAffiliateDetailsV } from '@/lib/common/ds/types/cop/COPAffiliateDetailsV';
import type { YN } from '@/lib/core/common/ds/types/YN';

export default function COPAffiliatesEditForm({ store }: { store: Store<COPAffiliateDetailsV> }) {
  const row = useCurrentRowSync(store);
  if (!row || !store) {
    return null;
  }
  return (
    <div className="grid gap-4 py-4">
      <YNInput
        value={row.accountStatus === null ? null : (row.accountStatus as YN)}
        onChange={(value) => store.setValue('accountStatus', value)}
        label="Account Status"
      />
      <TextInput
        value={row.affiliateId ?? ''}
        onChange={(value) => store.setValue('affiliateId', value)}
        label="Affiliate Id"
      />
      <TextInput
        value={row.affiliateName ?? ''}
        onChange={(value) => store.setValue('affiliateName', value)}
        label="Affiliate Name"
      />
      <NumberInput
        value={row.bidAcceptanceRate ?? undefined}
        onChange={(value) => store.setValue('bidAcceptanceRate', value)}
        label="Bid Acceptance Rate"
      />
      <TextInput
        value={row.docusignId ?? ''}
        onChange={(value) => store.setValue('docusignId', value)}
        label="Docusign Id"
      />
      <NumberInput
        value={row.netTerms ?? undefined}
        onChange={(value) => store.setValue('netTerms', value)}
        label="Net Terms"
      />
      <NumberInput
        value={row.successfulWorkRequestsBid ?? undefined}
        onChange={(value) => store.setValue('successfulWorkRequestsBid', value)}
        label="Successful Work Requests Bid"
      />
      <NumberInput
        value={row.totalWorkRequestsBid ?? undefined}
        onChange={(value) => store.setValue('totalWorkRequestsBid', value)}
        label="Total Work Requests Bid"
      />
    </div>
  );
}
