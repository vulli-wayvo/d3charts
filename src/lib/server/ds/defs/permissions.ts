interface Permission {
  code: string;
  name: string;
  description: string;
}

export const ALL_PERMISSIONS: Permission[] = [
  {
    code: 'DataSource.*.Create',
    name: 'Hide Book Order Button',
    description: 'This is used hide book order button',
  },
  {
    code: 'Page.*.Readonly/Access',
    name: 'View Price Column',
    description: 'This is used to view price column',
  },
  {
    code: 'ROLES_READ',
    name: 'Roles Read',
    description: 'This is used to read roles',
  },
  {
    code: 'ROLES_FULL',
    name: 'Roles Full',
    description: 'This is used to full roles',
  },
];
