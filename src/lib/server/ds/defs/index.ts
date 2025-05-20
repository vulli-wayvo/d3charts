/* Copyright (c) 2024-present Wayvo Corp. */

import { COREDataSources } from './core';
import { COPDataSources } from './cop';
import { AMAZONDataSources } from './amazon';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const DataSources: any = {
  ...COPDataSources,
  ...COREDataSources,
  ...AMAZONDataSources,
};
