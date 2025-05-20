import type { State } from '../../types';
import { getAttributes } from '../../utils';

export default ({ index, tableName, dsName, columns, moduleCode, schemaName }: State) => {
  const attributes = getAttributes(columns, index);
  return `/* Copyright (c) 2024-present Wayvo Corp. */

import type { DataSource } from '@/lib/core/common/ds/types/DataSource';
import { DefaultAttribute, DefaultDataSource, DefaultFullAccess } from '@/lib/server/ds/defs/defaults';
import type { ${dsName} } from '@/lib/common/ds/types/${moduleCode ? `${moduleCode}/` : ''}${dsName}';

export const ${dsName}DS: DataSource<${dsName}> = {
  ...DefaultDataSource,
  id: '${dsName}',
  tableName: '${tableName}',${schemaName && schemaName !== 'default' ? `\n  schema: '${schemaName}',` : ''}
  attributes: [${attributes}],
  access: [
    {
      ...DefaultFullAccess,
      roleCode: 'admin',
    },
  ],
  // preQuery: async ({ query, session }) => {
  //   const customerName = checkAndGetCustomerName(session);
  //   query.data = { ...query.data, customerName };
  //   return query;
  // },
};
`;
};
