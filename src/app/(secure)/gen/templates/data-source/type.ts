import type { State } from '../../types';
import { getInterfaceFields } from '../../utils';

export default ({ index, dsName, columns }: State) => {
  const { fields, hasYNField, hasDateTime, hasDate, hasTime } = getInterfaceFields(columns, index);

  return `/* Copyright (c) 2024-present Wayvo Corp. */

import type { ${[hasDateTime && 'ISODateTimeString', hasDate && 'ISODateString', hasTime && 'ISOTimeString']
    .filter(Boolean)
    .join(', ')} } from '@/lib/core/common/ds/types/DataSource';
${hasYNField ? 'import type { YN } from "@/lib/core/common/ds/types/YN";' : ''}

export interface ${dsName} {
${fields}
}
`;
};
