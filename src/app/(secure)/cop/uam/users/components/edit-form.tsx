import { useCurrentRowSync } from '@/components/core/hooks/useStoreHooks';
import { TextInput } from '@/components/core/page/fields';
import { SelectInput } from '@/components/core/page/fields';
import { Checkbox } from '@/components/ui/checkbox';
import type { COPMetroOneUserDetailsV } from '@/lib/common/ds/types/cop/COPMetroOneUserDetailsV';
import type { COPUsers } from '@/lib/common/ds/types/cop/COPUsers';
import type { Store } from '@/lib/core/common/types/Store';
import { useState } from 'react';

export default function COPUsersEditForm({
  store,
  userStore,
}: { store: Store<COPMetroOneUserDetailsV>; userStore: Store<COPUsers> }) {
  const [userRoles, setuserRoles] = useState<string[]>([]);
  const dummyroles = ['Admin', 'User', 'Manager', 'Super Admin'];
  const row = useCurrentRowSync(store);
  const userRow = useCurrentRowSync(userStore);

  if (!row || !store) {
    return null;
  }

  if (!userRow?.roles || !userRow?.region) {
    userStore.createNew({
      partialRecord: {
        accountStatus: row.employeeStatus ?? '',
        createdBy: null,
        creationDate: new Date().toISOString(),
        email: row.email ?? '',
        firstName: row.firstName ?? '',
        lastName: row.lastName ?? '',
        lastUpdateDate: new Date().toISOString(),
        lastUpdatedBy: null,
        phoneNumber: row.phoneNumber ?? '',
        region: '',
        userId: row.employeeId ?? undefined,
      },
      addOnTop: true,
    });
  }

  const handleRoleChange = (role: string) => {
    setuserRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));

    const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

    const updatedRoles = selectedRoles.includes(role)
      ? selectedRoles.filter((r) => r !== role)
      : [...selectedRoles, role];

    setSelectedRoles(updatedRoles);
    console.log('Updated Roles:', updatedRoles);
  };

  console.log('user roles', row.roles);
  return (
    <div className="grid gap-4 py-4">
      <TextInput
        value={row.employeeStatus ?? ''}
        onChange={(value) => store.setValue('employeeStatus', value)}
        label="Employee Status"
      />
      <TextInput value={row.email ?? ''} onChange={(value) => store.setValue('email', value)} label="Email" />
      <TextInput
        value={row.firstName ?? ''}
        onChange={(value) => store.setValue('firstName', value)}
        label="First Name"
      />
      <TextInput value={row.lastName ?? ''} onChange={(value) => store.setValue('lastName', value)} label="Last Name" />
      <TextInput
        value={row.phoneNumber ?? ''}
        onChange={(value) => store.setValue('phoneNumber', value)}
        label="Phone Number"
      />

      <div className="space-y-4 py-4">
        <div className="space-y-2">
          <h4 className="font-medium">Roles</h4>
          <div className="space-y-2">
            {dummyroles.map((index) => (
              <div key={index} className="flex items-center space-x-2">
                <Checkbox
                  id={index}
                  checked={userRoles.includes(index ?? '')}
                  onCheckedChange={() => handleRoleChange(index ?? '')}
                />
                <label htmlFor={index} className="font-medium text-sm">
                  {index}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SelectInput
        value={row.region}
        label="Region"
        placeholder="Select a Region"
        options={[
          { value: 'north', label: 'North' },
          { value: 'south', label: 'South' },
          { value: 'east', label: 'East' },
          { value: 'west', label: 'West' },
        ]}
        getLabel={(option: { label: string }) => option.label}
        getValue={(option: { value: string }) => option.value}
        onSelect={(value?: string, option?: { value: string; label: string }) => {
          userStore.setValue('region', value);
        }}
      />

      <SelectInput
        value={row.systemStatus}
        label="Status"
        placeholder="Select Status"
        options={[
          { value: 'active', label: 'Active' },
          { value: 'inactive', label: 'Inactive' },
          { value: 'pending', label: 'Pending' },
        ]}
        getLabel={(option: { label: string }) => option.label}
        getValue={(option: { value: string }) => option.value}
        onSelect={(value?: string, option?: { value: string; label: string }) => {
          store.setValue('systemStatus', value);
        }}
      />
    </div>
  );
}
