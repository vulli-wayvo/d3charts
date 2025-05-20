/* Copyright (c) 2024-present Wayvo Corp. */

'use client';

import { showError, showSuccess, showWarning } from '@/components/core/common/Notification';
import { confirmWithUser } from '@/components/core/common/UserConfirmationState';
import { touch } from '@/components/core/common/active';
import { deepEqual, deepUnwrap } from '@/lib/core/common/deepUtils';
import type { Attribute } from '@/lib/core/common/ds/types/Attribute';
import type { DSPost } from '@/lib/core/common/ds/types/DSPost';
import type { RecordStatus } from '@/lib/core/common/ds/types/RecordStatus';
import type {
  DBRow,
  Filters,
  NewRow,
  Query,
  Row,
  SchemaMember,
  SchemaMemberValue,
  SingleFilter,
  StringKeyof,
} from '@/lib/core/common/ds/types/filter';
import { AbortError, getErrorMessage } from '@/lib/core/common/error';
import {
  areEqualShallow,
  EMPTY_ARRAY,
  EMPTY_OBJECT,
  isEmpty,
  isEmptyObject,
  isNull,
  keys,
} from '@/lib/core/common/isEmpty';
import type {
  DSType,
  ErrorSource,
  PreQueryCallback,
  Store,
  StoreProps,
  StoreState,
} from '@/lib/core/common/types/Store';
import stringify from 'fast-json-stable-stringify';
import { PubSubClass } from './pub-sub';
import { STORE_CACHE, storeState } from './state';

const debug = process.env.NODE_ENV === 'development';

const EXCLUDE_ATTRIBUTES = [
  '_id',
  '_status',
  '_ca',
  '_changedAttributes',
  '_orig',
  '_newKeys',
  '_ov',
  '_cid',
  'createdAt',
  'createdBy',
  'updatedAt',
  'updatedBy',
];

export interface StoreEventMap<T extends object> {
  OnRecordActive: { id: string | null | undefined };
  OnCreateNewRecord: { id: string; record: NewRow<T> };
  OnBeforePost: { request: DSPost<T> };
  OnStoreClear: undefined;
  OnAfterQuery: undefined;
  OnBeforeQuery: { query: Query<T>; abortMessage?: string };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type KeyProps = Pick<StoreProps<any>, 'datasourceId' | 'alias' | 'page'>;

function getKey(props: KeyProps): string {
  const { datasourceId, alias, page } = props;
  return `${alias}-${datasourceId}-${page}`;
}

const InitPromiseCache: Map<string, Promise<void> | undefined> = new Map();

export function isFromDB<T extends object>(row?: Row<T> | null): row is DBRow<T> {
  return !isNull(row) && row._status !== 'N' && row._status !== 'I';
}

export function removeSystemAttributes<T extends object>(row: DBRow<T>): T {
  const { _status, _id, _orig, _ca, _changedAttributes, _cid, _newKeys, _ov, ...rest } = row;
  return rest as T;
}

export function toNewRow<T extends object>(row: Row<T>): NewRow<T> {
  const { _status, _id, _orig, _ca, _cid, _newKeys, _ov, ...rest } = row;
  return rest as NewRow<T>;
}

export class StoreClass<T extends object> implements Store<T> {
  page: string;
  datasourceId: string;
  ignorePKDuplicate = false;
  alias: string;
  limit: number;
  reverse = false;
  key = '';
  previousQuery = '';
  previousSmartFilters = '';
  previousPromise: Promise<void> | undefined;
  displayName: string;
  usageCount = 0;
  pubsub = new PubSubClass<StoreEventMap<T>>();
  transient?: boolean;
  localStore?: boolean;
  type: DSType = 'DataStore';
  feedback = '';
  data: Record<string, unknown> = {};
  filterLocally: boolean;
  includeCount?: boolean;
  preQueryCallbacks: PreQueryCallback<T>[] = [];
  select?: StringKeyof<T>[];

  constructor({
    page,
    displayName,
    datasourceId,
    alias,
    limit = 20,
    transient,
    localStore,
    type,
    filterLocally,
    includeCount,
    ignorePKDuplicate,
    select,
  }: StoreProps<T>) {
    this.datasourceId = datasourceId;
    this.page = page;
    this.alias = alias;
    this.limit = limit;
    this.transient = transient;
    this.localStore = localStore;
    this.displayName = displayName || `${alias} (${datasourceId})`;
    this.type = type ?? 'DataStore';
    this.filterLocally = filterLocally ?? false;
    this.includeCount = includeCount ?? false;
    this.key = getKey({ alias, datasourceId, page });
    this.ignorePKDuplicate = ignorePKDuplicate ?? false;
    this.select = select;
    // if (!ws()?.sendRequest) {
    //   throw Error('ws.sendRequest is not defined');
    // }
  }

  async init() {
    await this._initAttributes();
  }

  static get<T extends object>(props: KeyProps): Store<T> | null {
    const key = getKey(props);
    const s = STORE_CACHE.get(key) as Store<T>;
    if (s && s.status() === 'ok') {
      return s;
    } else {
      return null;
    }
  }

  getState(): StoreState<T> {
    return storeState.data[this.key];
  }

  cleanup(): void {
    if (STORE_CACHE.has(this.key)) {
      STORE_CACHE.delete(this.key);
      storeState.data[this.key] = undefined as unknown as StoreState<T>;
      storeState.attributes[this.datasourceId] = undefined as unknown as Attribute<T>[];
      storeState.pkAttributes[this.datasourceId] = undefined as unknown as Attribute<T>[];
    }
    // cleanupRegisteredAlias({
    //   workspaceId: this.workSpace,
    //   pageId: this.page,
    //   alias: this.alias,
    // });
  }

  addPreQueryCallback(callback: PreQueryCallback<T>): () => void {
    this.preQueryCallbacks = [...this.preQueryCallbacks, callback];
    return () => {
      this.preQueryCallbacks = this.preQueryCallbacks.filter((c) => c !== callback);
    };
  }

  // // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // static PROMISE_MAP = new Map<string, Promise<Store<any>>>();

  // static create<T extends object>(props: StoreProps<T>): Promise<Store<T>> {
  //   const key = getKey(props);
  //   if (StoreClass.PROMISE_MAP.has(key)) {
  //     return StoreClass.PROMISE_MAP.get(key) as Promise<Store<T>>;
  //   }
  //   const promise = new Promise<Store<T>>(async (resolve, reject) => {
  //     StoreClass.createAsync(props).then(resolve).catch(reject);
  //   });
  //   StoreClass.PROMISE_MAP.set(key, promise);
  //   return promise;
  // }

  static createSync<T extends object>(props: StoreProps<T>, instantiate?: () => Store<T>): Store<T> {
    const { limit, onInitialized, datasourceId } = props;
    const key = getKey(props);
    const s = STORE_CACHE.get(key) as Store<T>;
    if (s) {
      return s;
    }
    if (!storeState.attributes[datasourceId]) {
      storeState.attributes[datasourceId] = [];
      storeState.pkAttributes[datasourceId] = [];
    }
    const _storeState: StoreState<T> = {
      rows: { x: {} },
      rowIds: [],
      originalRows: {},
      initialQueryFired: false,
      query: { limit, offset: 0, filter: [], data: {} },
      isLoading: true,
      isPosting: false,
      insertable: false,
      updatable: false,
      deletable: false,
      queryable: true,
      autoQueryFired: false,
      hasMoreRows: true,
      selected: {},
      originalRowIds: [],
      status: 'pending',
      fieldErrors: {},
      storeFilters: [],
      smartSearchFilters: [],
      headerFilters: {},
      draftHeaderFilters: {},
    };
    storeState.data[key] = _storeState;
    const store: Store<T> = instantiate ? instantiate() : new StoreClass<T>(props);
    STORE_CACHE.set(key, store);
    if (typeof window !== 'undefined') {
      setTimeout(async () => {
        await store.init();
        await onInitialized?.(store);
        if (props.autoQuery && !store.initialQueryFired()) {
          await store.executeQuery();
        }
      }, 0);
    }
    return store;
  }

  _getPrimaryKeySync = (pkAttributes: Attribute<T>[], r: DBRow<T>): string => {
    if (this.ignorePKDuplicate || (pkAttributes?.length ?? 0) === 0) return this.newRecordID();
    const pk = pkAttributes.reduce(
      (key, attr) => `${key}${key === '' ? '' : '-'}${r[attr.code as unknown as keyof T] ?? this.newRecordID()}`,
      '',
    );
    if (!pk) {
      throw Error('Empty _id!');
    }
    return pk;
  };

  afterAttributeInit() {
    // override in subclass
  }

  _initAttributes = async (): Promise<void> => {
    if (this.type === 'LocalDataStore' || this.type === 'CloudDataStore' || this.type === 'KPIDataStore') return;
    const { datasourceId, key } = this;

    const attrs = storeState.attributes[datasourceId];
    if (attrs.length > 0) {
      storeState.data[this.key].status = 'ok';
      this.afterAttributeInit();
      return;
    }
    let previousInitPromise = InitPromiseCache.get(datasourceId);
    // eslint-disable-next-line @typescript-eslint/no-this-alias
    const that = this;
    if (!previousInitPromise) {
      previousInitPromise = new Promise<void>((resolve, reject) => {
        async function run() {
          try {
            const res = await fetch('/api/attributes', {
              method: 'POST',
              credentials: 'include',
              body: JSON.stringify({ ds: datasourceId }),
            });
            const { attributes, status, message } = (await res.json()) as {
              attributes: Attribute<T>[];
              status: 'OK' | 'ERROR';
              message: string;
            };
            if (status === 'ERROR') {
              throw Error(message);
            }
            if (attributes.length === 0) {
              throw Error(`No attributes found for dataSource ${datasourceId}!`);
            }
            const pks = attributes.filter((a) => a.primary);
            storeState.attributes[datasourceId] = attributes;
            storeState.pkAttributes[datasourceId] = pks;
            storeState.data[key].status = 'ok';
            that.afterAttributeInit();
          } catch (e) {
            console.error(e);
            storeState.data[key].status = 'error';
            storeState.data[key].error = getErrorMessage(e);
            throw e;
          }
        }
        run()
          .then(resolve)
          .catch(reject)
          .finally(() => {
            InitPromiseCache.delete(datasourceId);
          });
      });
      InitPromiseCache.set(datasourceId, previousInitPromise);
    } else {
      previousInitPromise = previousInitPromise
        .then(() => {
          storeState.data[key].status = 'ok';
          that.afterAttributeInit();
        })
        .catch((e) => {
          storeState.data[key].status = 'error';
          storeState.data[key].error = getErrorMessage(e);
        });
    }
    return previousInitPromise;
  };

  setAttributes = (attrs: Attribute<T>[]) => {
    const { datasourceId, key } = this;
    const pks = attrs.filter((a) => a.primary);
    storeState.attributes[datasourceId] = attrs;
    storeState.pkAttributes[datasourceId] = pks;
    storeState.data[key].status = 'ok';
  };

  attributes = (): Attribute<T>[] => {
    const { datasourceId } = this;
    return storeState.attributes[datasourceId] ?? [];
  };

  getAttribute = (attr: string): Attribute<T> | undefined => {
    return (this.attributes() ?? []).find((a) => a.code === attr);
  };

  pkAttributes = (): Attribute<T>[] => {
    const { datasourceId } = this;
    return storeState.pkAttributes[datasourceId] ?? [];
  };

  setIsLoading = (isLoading: boolean) => {
    this.getState().isLoading = isLoading;
  };

  setIsPosting = (isPosting: boolean) => {
    this.getState().isPosting = isPosting;
  };

  setTotalRowCount = (count: number) => {
    this.getState().totalRowCount = count;
  };

  setStoreFilters = (filters: Filters<T>) => {
    this.getState().storeFilters = filters;
  };

  setSmartSearchFilters = (filters: Filters<T>) => {
    this.getState().smartSearchFilters = filters;
  };

  setHeaderFilter = (filter: SingleFilter<T>) => {
    const attr = keys(filter)[0];
    this.getState().draftHeaderFilters[attr] = filter[attr];
  };

  setHeaderFilters = (filters: SingleFilter<T>[]) => {
    const headerFilters = filters.reduce(
      (acc, filter) => {
        const attr = keys(filter)[0];
        acc[attr] = filter[attr];
        return acc;
      },
      {} as SingleFilter<T>,
    );
    this.getState().draftHeaderFilters = headerFilters;
  };

  clearHeaderFilter = (attr: StringKeyof<T>) => {
    // biome-ignore lint/style/noNonNullAssertion: this is the way to clear the filter
    this.getState().draftHeaderFilters[attr] = undefined!;
    this.refresh();
  };

  getHeaderFilter = (attr: StringKeyof<T>): SingleFilter<T> | undefined => {
    const val = this.getState().draftHeaderFilters[attr];
    if (val) {
      return { [attr]: val } as unknown as SingleFilter<T>;
    }
    return undefined;
  };

  hasHeaderFilterApplied = (attr: StringKeyof<T>): boolean => {
    return !!this.getState().headerFilters[attr];
  };

  isHeaderFilterDirty = (attr: StringKeyof<T>): boolean => {
    const hf = this.getState().headerFilters[attr];
    const df = this.getState().draftHeaderFilters[attr];
    return !deepEqual(hf, df);
  };

  storeFilters = (): Filters<T> => {
    return this.getState().storeFilters;
  };

  smartSearchFilters = (): Filters<T> => {
    return this.getState().smartSearchFilters;
  };

  headerFilters = (): SingleFilter<T>[] => {
    const headerFilters = deepUnwrap(this.getState().headerFilters);
    const gridHeaderFilters = keys(headerFilters).map((attr) => {
      return { [attr]: headerFilters[attr] } as unknown as SingleFilter<T>;
    });
    return gridHeaderFilters;
  };

  isBusy = () => {
    return this.getState().isLoading || this.getState().isPosting;
  };

  isLoading = () => {
    return this.getState().isLoading;
  };

  isPosting = () => {
    return this.getState().isPosting;
  };

  setInitialQueryFired = (bool: boolean) => {
    this.getState().initialQueryFired = bool;
  };

  initialQueryFired = () => {
    return this.getState().initialQueryFired;
  };

  async executeQuery(
    {
      query = {},
      noClear,
      force = false,
      handleResponse,
    }: {
      query?: Query<T>;
      noClear?: true;
      force?: boolean;
      handleResponse?: (rows: DBRow<T>[]) => void;
    } = { query: {} },
  ) {
    this.setInitialQueryFired(true);

    // touch();
    const { datasourceId } = this;
    if (!query.limit) {
      query.limit = this.limit;
    }
    if (!query.offset) {
      query.offset = 0;
    }
    const sort = query.sort;
    if (!sort) {
      query.sort = this.getSort();
    }
    if (this.select) {
      query.select = this.select;
    }

    if (this.preQueryCallbacks) {
      // apply pre query callbacks before backing up the filter to storeFilters
      // so that they are used to compare with the previous query
      this.preQueryCallbacks.forEach((callback) => {
        query = callback(query);
      });
    }

    const storeFilters = query.filter ?? []; // backup the user filter to be persisted later
    const smartSearchFilters = this.getState().smartSearchFilters;
    let currentSmartFilters = '';
    if (smartSearchFilters.length) {
      const ssFilters = deepUnwrap(smartSearchFilters);
      currentSmartFilters = stringify(ssFilters) ?? '';
      // add smart search filters to the query
      query.filter = [...(query.filter ?? []), ...ssFilters];
    }

    const draftHeaderFilters = this.getState().draftHeaderFilters;
    const gridHeaderFilters = keys(draftHeaderFilters).map((attr) => {
      return { [attr]: draftHeaderFilters[attr] };
    });
    if (gridHeaderFilters.length) {
      // add grid header filters to the query
      query.filter = [...(query.filter ?? []), ...gridHeaderFilters];
    }

    const headerFilters = deepUnwrap(draftHeaderFilters);
    const headerFiltersChanged = !deepEqual(headerFilters, this.getState().headerFilters);

    this.getState().headerFilters = headerFilters;

    const pubSubProps: StoreEventMap<T>['OnBeforeQuery'] = { query };
    await this.pubsub.pub('OnBeforeQuery', pubSubProps);

    if (pubSubProps.abortMessage) {
      showError(pubSubProps.abortMessage);
      return;
    }

    // do not include gridHeaderFilters or currentSmartFilters in previousQuery
    // as the previousQuery is reused when sorting/pagination
    // and we need to join the filters again with the latest gridHeaderFilters and currentSmartFilters
    const q = { ...query, filter: storeFilters };
    const currentQuery = stringify(q) ?? '';
    if (
      !force &&
      currentQuery === this.previousQuery &&
      currentSmartFilters === this.previousSmartFilters &&
      !headerFiltersChanged
    ) {
      if (debug) {
        console.info('Same query', this.datasourceId, this.alias, {
          currentQuery,
          previousQuery: this.previousQuery,
        });
      }
      return this.previousPromise;
    }
    if (debug) {
      console.info('Query changed', this.datasourceId, this.alias, { currentQuery, previousQuery: this.previousQuery });
    }

    this.previousQuery = currentQuery;
    this.previousSmartFilters = currentSmartFilters;
    if (handleResponse == null) {
      this.setIsLoading(true);
    }
    this.setStoreFilters(storeFilters); // persist the user filter so that it can be applied to smart search

    if (this.filterLocally) {
      try {
        if (this.initialQueryFired()) {
          // applyLocalFilters(this, query.filter, query.sort);
          if (sort) {
            this.setSort(sort);
          }
        }
      } finally {
        this.setIsLoading(false);
      }
      return;
    }

    this.previousPromise = new Promise<void>((resolve, reject) => {
      const run = async () => {
        await this.init();
        const allPromises = [];
        const rowsPromise = fetchData<T>({
          datasourceId,
          query,
        })
          .then(async (res) => {
            const cb = () => {
              if (handleResponse) {
                handleResponse(res);
              } else {
                this.processServerResponse(res);
              }
              this.setIsLoading(false);
            };
            if (!noClear) {
              await this.clearBeforeRefresh(cb);
            } else {
              cb();
            }
            return res;
          })
          .catch(async (e) => {
            showError(getErrorMessage(e));
            if (!noClear) {
              await this.clearBeforeRefresh();
            }
            return [];
          })
          .finally(() => {
            this.setIsLoading(false);
          });
        allPromises.push(rowsPromise);
        if (this.includeCount) {
          const countPromise = fetchData<T>({
            datasourceId,
            query: { ...query, countOnly: true },
          }).catch(() => {
            return 0;
          });
          allPromises.push(countPromise);
        }
        const [_res, count] = await Promise.all(allPromises);
        if (typeof count === 'number') {
          this.setTotalRowCount(count);
        }
      };
      run()
        .then(async () => {
          if (sort) {
            this.setSort(sort);
          }
          resolve();
        })
        .catch((e) => {
          console.error('catch', e);
          reject(e);
        });
    });

    return this.previousPromise;
  }

  isDeletable = (): boolean => {
    return this.getState().deletable;
  };

  isUpdatable = (): boolean => {
    return this.getState().updatable;
  };

  isInsertable = (): boolean => {
    return this.getState().insertable;
  };

  isQueryable = (): boolean => {
    return this.getState().queryable;
  };

  setQueryable = (queryable: boolean) => {
    this.getState().queryable = queryable;
  };

  setInsertable = (insertable: boolean) => {
    this.getState().insertable = insertable;
  };

  setUpdatable = (updatable: boolean) => {
    this.getState().updatable = updatable;
  };

  setDeletable = (deletable: boolean) => {
    this.getState().deletable = deletable;
  };

  isReadonly = () => !this.isUpdatable() && !this.isInsertable() && !this.isDeletable();

  confirm = async (): Promise<boolean> => {
    const confirmed = await confirmWithUser({
      title: 'Discard Changes?',
      content: `Are you sure you want to discard the changes made to ${this.displayName}?`,
    });
    return confirmed;
  };

  sort = async (sort?: SchemaMember<T, number>): Promise<void> => {
    if (this.isStoreDirty() && !this.isReadonly()) {
      const confirmed = await this.confirm();
      if (!confirmed) {
        return;
      }
      this.resetStore();
    }

    const query: Query<T> = JSON.parse(this.previousQuery || '{}');
    query.sort = sort;
    query.offset = 0;

    await this.executeQuery({ query });
  };

  next = async (): Promise<void> => {
    if (this.isStoreDirty() && !this.isReadonly()) {
      const confirmed = await this.confirm();
      if (!confirmed) {
        return;
      }
      this.resetStore();
    }
    const query: Query<T> = JSON.parse(this.previousQuery || '{}');
    // if (this.filterLocally && !this.ds.startsWith('__ds__')) {
    //   this.platform.showWarning(
    //     `Calling next() is not allowed on a locally filtered store! Consider increasing query limit [Store: ${this.ds}.${this.alias}]`,
    //     { appUid: this.appUid, pageId: this.pageId, itemId: this.itemId ?? '' },
    //   );
    //   return;
    // }
    const nextOffset = (query.offset || 0) + this.limit;
    query.offset = nextOffset;
    this.setIsLoading(true);
    return this.executeQuery({
      query,
      noClear: true,
    });
  };

  goToPage = async (page: number): Promise<void> => {
    const limit = this.limit;
    const totalRowCount = this.getState().totalRowCount;
    if (!totalRowCount || totalRowCount <= limit * page) {
      return Promise.resolve();
    }
    if (this.isStoreDirty() && !this.isReadonly()) {
      const confirmed = await this.confirm();
      if (!confirmed) {
        return;
      }
      this.resetStore();
    }
    const query: Query<T> = JSON.parse(this.previousQuery || '{}');
    // if (this.filterLocally && !this.ds.startsWith('__ds__')) {
    //   this.platform.showWarning(
    //     `Calling next() is not allowed on a locally filtered store! Consider increasing query limit [Store: ${this.ds}.${this.alias}]`,
    //     { appUid: this.appUid, pageId: this.pageId, itemId: this.itemId ?? '' },
    //   );
    //   return;
    // }
    query.offset = limit * page;
    this.setIsLoading(true);
    return this.executeQuery({
      query,
    });
  };

  getPreviousQuery = (): Query<T> | undefined => {
    return this.previousQuery ? JSON.parse(this.previousQuery) : undefined;
  };

  getNextOffset = (): number => {
    const query = this.getPreviousQuery();
    return query ? (query.offset || 0) + this.limit : 0;
  };

  setLimit = (limit: number): Promise<void> => {
    this.limit = limit;
    return this.refresh(false, limit);
  };

  refresh = async (force = true, limit?: number): Promise<void> => {
    if (this.isStoreDirty() && !this.isReadonly()) {
      const confirmed = await this.confirm();
      if (!confirmed) {
        return;
      }
      this.resetStore();
    }

    const query: Query<T> = JSON.parse(this.previousQuery || '{}');
    query.offset = 0;
    if (limit) {
      query.limit = limit;
    }
    return this.executeQuery({ query, force });
  };

  refreshRow = async (id: string): Promise<DBRow<T> | null> => {
    const pkAttributes = this.pkAttributes();
    if (pkAttributes.length === 0) {
      showError(`Store: ${this.datasourceId} (${this.alias}) has no pk attributes!`);
      return null;
    }
    const row = this.row(id) as T;
    if (!row) {
      showError(`Row with id ${id} not found in dataSource: ${this.datasourceId} (${this.alias})!`);
      return null;
    }
    const data: SchemaMemberValue<T> = {};
    for (const attr of pkAttributes) {
      const val = row[attr.code];
      if (val == null) {
        showError(`Row with id ${id} has no value for pk attribute: ${attr.code}!`);
        return null;
      }
      data[attr.code] = val;
    }
    const rows = await fetchData<T>({
      datasourceId: this.datasourceId,
      query: {
        data,
      },
    });
    if (rows.length === 0) {
      showError(`Row with id ${id} not found in dataSource: ${this.datasourceId} (${this.alias})!`);
      return null;
    }
    if (rows.length > 1) {
      showError(`Multiple rows found for id ${id} in dataSource: ${this.datasourceId} (${this.alias})!`);
      return null;
    }
    const dbRow = rows[0];
    this.setRow(id, dbRow);
    return dbRow;
  };

  applyHeaderFiltersIfChanged = async () => {
    const query: Query<T> = JSON.parse(this.previousQuery || '{}');
    query.offset = 0;
    return this.executeQuery({ query });
  };

  clearSync = (keepCurrentRowId = false) => {
    if (debug) {
      console.info('Clearing store sync', this.datasourceId, this.alias);
    }
    this.deSelectAll();
    this.setRowIds([]);
    this.setOriginalRowIds([]);
    this.setRows({});
    this.setTotalRowCount(0);
    if (!keepCurrentRowId) {
      this.setCurrentRowId('');
    }
    this.previousQuery = '';
    this.previousPromise = undefined;
  };

  private clearBeforeRefresh = async (cb?: () => void) => {
    if (debug) {
      console.info('Clearing store', this.datasourceId, this.alias);
    }
    this.deSelectAll();
    this.setRowIds([]);
    this.setOriginalRowIds([]);
    this.setRows({});
    this.setTotalRowCount(0);
    // do not clear currentRowId on refresh, to avoid losing the current record
    // this.setCurrentRowId('');
    cb?.();

    await this.pubsub.pub('OnStoreClear', undefined);
  };

  clear = async () => {
    await this.clearBeforeRefresh(() => {
      this.previousQuery = '';
      this.previousPromise = undefined;
      this.setCurrentRowId('');
    });
  };

  clearCache = async () => {
    await this.clear();
  };

  setSort = (sort?: SchemaMember<T, number>) => {
    this.getState().sort = sort;
  };

  getSort = (): SchemaMember<T, number> | undefined => {
    return this.getState().sort;
  };

  rowIds = () => {
    return this.getState().rowIds;
  };

  forEach = (fn: (row: Row<T>, rowId: string, index: number) => void) => {
    this.rowIds().forEach((rowId, index) => {
      fn(this.row(rowId), rowId, index);
    });
  };

  find = (fn: (row: Row<T>, rowId: string, index: number) => boolean): Row<T> | undefined => {
    const rowIds = this.rowIds();
    for (let index = 0; index < rowIds.length; index++) {
      const rowId = rowIds[index];
      const row = this.row(rowId);
      if (fn(row, rowId, index)) {
        return row;
      }
    }
    return undefined;
  };

  rowIdAtIndex = (index: number) => {
    return this.getState().rowIds[index];
  };

  setRowIds = (rowIds: string[]) => {
    this.getState().rowIds = rowIds;
  };

  originalRowsIds = () => {
    return this.getState().originalRowIds;
  };

  setOriginalRowIds = (originalRowIds: string[]) => {
    this.getState().originalRowIds = originalRowIds;
  };

  setRows = (rows: Record<string, Row<T>>) => {
    this.getState().rows = rows;
  };

  setRow = (id: string, row: Row<T>) => {
    this.getState().rows[id] = row;
  };

  setOriginalRows = (rows: Record<string, DBRow<T>>) => {
    this.getState().originalRows = rows;
  };

  row = (id: string): Row<T> => {
    const row = this.getState().rows[id];
    if (!row) {
      console.error({
        rowIds: deepUnwrap(this.rowIds()),
        rows: deepUnwrap(this.rows()),
      });
      throw Error(`Row with id ${id} not found in dataSource: ${this.datasourceId} (${this.alias})!`);
    }
    return row;
  };

  dbRow = (id: string): DBRow<T> => {
    return this.row(id) as DBRow<T>;
  };

  status = () => {
    return this.getState().status;
  };

  error = () => {
    return this.getState().error;
  };

  rows = () => {
    return this.getState().rows as Record<string, Row<T>>;
  };

  list = (): ReadonlyArray<Row<T>> => {
    if (this.status() === 'ok') {
      return this.rowIds().map(this.row);
    }
    return EMPTY_ARRAY;
  };

  dbList = (): ReadonlyArray<DBRow<T>> => {
    if (this.status() === 'ok') {
      return this.rowIds().map(this.row) as DBRow<T>[];
    }
    return EMPTY_ARRAY;
  };

  currentRowId = () => {
    return this.getState().currentRowId;
  };

  currentRow = (): Row<T> | undefined => {
    const id = this.currentRowId();
    if (!id) return undefined;
    return this.row(id) as Row<T> | undefined;
  };

  currentRowErrorIfNull = (): Row<T> => {
    const id = this.currentRowId();
    if (!id) throw Error(`currentRowId is null!`);
    const row = this.row(id);
    if (!row) throw Error(`currentRow is null!`);
    return row;
  };

  currentDBRowErrorIfNull = (): DBRow<T> => {
    const id = this.currentRowId();
    if (!id) throw Error(`currentRowId is null!`);
    const row = this.row(id);
    if (!row) throw Error(`currentRow is null!`);
    return row as DBRow<T>;
  };

  isRowFromDB = (id?: string): boolean => {
    if (!id) return false;
    return isFromDB(this.row(id));
  };

  isCurrentRowFromDB = (): boolean => {
    const id = this.currentRowId();
    return this.isRowFromDB(id);
  };

  setCurrentRowId = (currentRowId?: string, replaced = false) => {
    this.getState().currentRowId = currentRowId;
    if (!replaced) {
      this.pubsub.pub('OnRecordActive', { id: currentRowId });
    }
  };

  sub = <K extends keyof StoreEventMap<T>>(
    event: K,
    listener: <E extends K>(_event: E, props: StoreEventMap<T>[E]) => Promise<void>,
  ): (() => void) => {
    if (event === 'OnRecordActive') {
      const currentRowId = this.currentRowId();
      if (currentRowId) {
        const immediateListener = () =>
          listener(event, {
            id: currentRowId,
          } as StoreEventMap<T>[K]);
        setTimeout(immediateListener, 1);
      }
    }
    return this.pubsub.sub(event, listener);
  };

  setCurrentRow = (row: Row<T>) => {
    this.setCurrentRowId(this.rowId(row));
  };

  rowId = (row: Row<T>): string => {
    return row._id ?? row._cid ?? 'MISSING_ROW_ID';
  };

  setRowStatus = (id: string, status: RecordStatus) => {
    this.getState().rows[id]._status = status;
  };

  rowStatus = (id: string): RecordStatus => {
    return this.getState().rows[id]._status ?? 'Q';
  };

  setOriginalRow = (id: string, row: DBRow<T>) => {
    this.getState().originalRows[id] = row;
  };

  removeOriginalRow = (id: string) => {
    delete this.getState().originalRows[id];
  };

  originalRow = (id: string): DBRow<T> => {
    return this.getState().originalRows[id] as DBRow<T>;
  };

  originalRows = () => {
    return this.getState().originalRows as Record<string, DBRow<T>>;
  };

  resetRow = (id: string) => {
    let originalRow = this.originalRow(id);
    if (originalRow) {
      originalRow = { ...deepUnwrap(originalRow) };
      this.getState().rows[id] = originalRow;
      delete this.getState().originalRows[id];
    } else if (!isFromDB(this.row(id))) {
      // if the row is not in the original rows, it means it's a new row
      // we need to delete it from the rows
      this.getState().rowIds = this.getState().rowIds.filter((_id) => _id !== id);
      delete this.getState().rows[id];
      if (this.currentRowId() === id) {
        this.setCurrentRowId(this.getState().rowIds[0]);
      }
    }
  };

  resetStore() {
    if (this.isStoreDirty() || this.hasNewRows()) {
      const id = this.currentRowId();
      const records = { ...this.rows() };
      const _originalRecords = this.originalRows();
      keys(_originalRecords).forEach((_id) => {
        records[_id] = _originalRecords[_id];
      });
      keys(records).forEach((_id) => {
        if ((records[_id]._status ?? 'Q') !== 'Q') {
          delete records[_id];
        }
      });

      this.setRows(records);
      const currentOrder = this.rowIds().filter((_id) => !!records[_id]);
      const extraRecordIds = (keys(records) as string[]).filter((_id) => currentOrder.indexOf(_id) === -1);
      const recordsOrder = [...currentOrder, ...extraRecordIds];
      if (recordsOrder.length) {
        this.setRowIds(recordsOrder);
        if (!(id && records[id])) {
          this.setCurrentRowId(recordsOrder[0]);
        }
      } else {
        this.setRowIds([]);
        this.setCurrentRowId('');
      }
      this.setOriginalRows({});
    }
  }

  deleteRow = async (id: string) => {
    const targetRow = this.row(id);
    if (isFromDB(targetRow) && !this.localStore) {
      let originalRow = this.originalRow(id);
      if (!originalRow) {
        // it's the first time this row is being updated...
        originalRow = deepUnwrap(targetRow);
        this.setOriginalRow(id, originalRow);
      }
      this.setRowStatus(id, 'D');
    } else {
      this.deleteFromStore(id);
    }
  };

  deleteFromStore = (id: string) => {
    const rowIds = [...this.rowIds()];
    const index = rowIds.indexOf(id);
    if (index === -1) {
      throw new Error(`Cannot delete row with id ${id} because it does not exist`);
    }
    rowIds.splice(index, 1);
    this.setRowIds(rowIds);
    delete this.getState().rows[id];
    delete this.getState().originalRows[id];
    this.deSelectRow(id);
    const idVal = rowIds[index] ?? rowIds[rowIds.length];
    if (!isEmpty(idVal)) {
      this.setCurrentRowId(idVal);
    } else {
      this.setCurrentRowId(undefined);
    }
  };

  private populateId(rows: DBRow<T>[]) {
    const pkAttributes = this.pkAttributes();
    rows.forEach((r) => {
      if (!r._id) {
        r._id = this._getPrimaryKeySync(pkAttributes, r);
      }
    });
  }

  processServerResponse(rows: DBRow<T>[]): void {
    const _rowIds: string[] = [];
    const _rows: Record<string, DBRow<T>> = {};
    const pkAttributes = this.pkAttributes();
    const existingRowIds = this.rowIds();
    for (let i = 0; i < rows.length; i++) {
      const cr = rows[i];
      cr._id = this._getPrimaryKeySync(pkAttributes, cr);
      if (_rows[cr._id] || existingRowIds.includes(cr._id)) {
        showError(
          `Duplicate primary key value '${cr._id}' found in dataSource '${this.datasourceId}' with alias '${this.alias}'! Make sure to choose the right combination of primary keys that are unique!.`,
        );
      }
      _rows[cr._id] = cr;
      _rowIds.push(cr._id);
    }

    if (this.reverse) {
      _rowIds.reverse();
    }

    this.setRows({
      ...this.getState().rows,
      ..._rows,
    });
    // this.setOriginalRecords({ ...this.originalRecords(), ...records });
    this.addNewRowIds(_rowIds, rows);
    this.getState().hasMoreRows = _rowIds.length >= this.limit;
    let currentRowId = this.currentRowId();
    if (currentRowId && this.rowIds().indexOf(currentRowId) === -1) {
      currentRowId = '';
    }
    currentRowId = currentRowId || this.rowIds()[0];
    this.setCurrentRowId(currentRowId);
  }

  addNewRowIds = (rowIds: string[], _rows: DBRow<T>[]) => {
    if (this.reverse) {
      this.setRowIds([...rowIds, ...this.rowIds()]);
      this.setOriginalRowIds([...rowIds, ...this.originalRowsIds()]);
    } else {
      this.setRowIds([...this.rowIds(), ...rowIds]);
      this.setOriginalRowIds([...this.originalRowsIds(), ...rowIds]);
    }
  };

  hasMoreRows = () => {
    return this.getState().hasMoreRows;
  };

  counter = 0;
  newRecordID = () => {
    return `r${++this.counter}`;
  };

  async createNew({
    partialRecord = {},
    addOnTop = true,
    addAfter,
    cid,
    status = 'I',
  }: {
    partialRecord?: NewRow<T>;
    addOnTop?: boolean;
    addAfter?: string;
    cid?: string;
    status?: RecordStatus;
  } = {}): Promise<string | undefined> {
    await this.init();

    const defaultValues = {
      ...partialRecord,
    };

    let dbRow = false;
    if (status === 'Q' || status === 'U') {
      dbRow = true;
    }
    const _cid =
      cid ||
      (status === 'Q' || status === 'U'
        ? this._getPrimaryKeySync(this.pkAttributes(), defaultValues as unknown as DBRow<T>)
        : this._getPrimaryKeySync(this.pkAttributes(), defaultValues as unknown as DBRow<T>));
    const _status = status || 'I';
    const newRec = {
      ...defaultValues,
      [dbRow ? '_id' : '_cid']: _cid,
      _status,
    } as NewRow<T>;
    await this.pubsub.pub('OnCreateNewRecord', {
      id: _cid,
      record: newRec,
    });

    this.setRow(_cid, newRec);
    let rowIds = this.rowIds();
    // do not insert if the _cid already exists
    // this happens sometime during comment creation
    if (!rowIds.includes(_cid)) {
      if (addAfter) {
        const index = rowIds.indexOf(addAfter);
        if (index === -1) {
          throw new Error(`Cannot add record after ${addAfter} because it does not exist`);
        }
        rowIds = [...rowIds.slice(0, index + 1), _cid, ...rowIds.slice(index + 1)];
      } else {
        rowIds = addOnTop ? [_cid, ...rowIds] : [...rowIds, _cid];
      }
      this.setRowIds(rowIds);
    }
    this.setCurrentRowId(_cid);
    return _cid;
  }

  getRowsToPost = (dirtyRows: Row<T>[]): Row<T>[] => {
    return dirtyRows.map((record) => {
      const rec = deepUnwrap(record);
      if (rec?._status === 'U' && rec._orig) {
        rec._changedAttributes = { ...rec._orig };
      }
      rec._orig = undefined;
      rec._newKeys = undefined;
      return rec;
    });
  };

  dirtyRows = (): Row<T>[] => {
    const dirtyRows = this.list().filter((record: Row<T>) => (record._status ?? 'Q') !== 'Q' && record._status !== 'N');
    return dirtyRows;
  };

  hasDirtyRows = (): boolean => {
    const dirtyRow = this.find((row: Row<T>) => (row._status ?? 'Q') !== 'Q' && row._status !== 'N');
    return !!dirtyRow;
  };

  hasNewRows = (): boolean => {
    const newRow = this.list().find((r) => r._status === 'N');
    return !!newRow;
  };

  isStoreDirty = (): boolean => {
    if (!isEmptyObject(this.originalRows())) {
      return true;
    }
    return this.hasDirtyRows();
  };

  isRowDirty = (id: string): boolean => {
    return !!this.originalRow(id);
  };

  isRowAttributeDirty = (id: string, attr: keyof T): boolean => {
    const _orig = this.originalRow(id);
    if (!_orig) return false;
    return _orig[attr] !== this.row(id)?.[attr];
  };

  // row update related methods
  private processUpdateRow = (id: string, partialRecord: Partial<T>, skipDirty = false): Row<T> => {
    let _currentRecord = this.row(id);
    if (isFromDB(_currentRecord)) {
      let originalRecord = this.originalRow(id);
      if (!originalRecord) {
        // no originalRecord means... it's the first time this record is being updated...
        originalRecord = deepUnwrap(_currentRecord);
        this.setOriginalRow(id, originalRecord);
      }
      const currentRecord = { ...deepUnwrap(_currentRecord) };
      let _orig = currentRecord._orig ? currentRecord._orig : ({} as Partial<T>);
      const _newKeys: StringKeyof<T>[] = currentRecord._newKeys ? [...currentRecord._newKeys] : [];
      (keys(partialRecord) as StringKeyof<T>[]).forEach((key) => {
        const newVal = partialRecord[key];
        const oldVal = currentRecord[key];
        if (!areEqualShallow(oldVal, newVal)) {
          if (!skipDirty) {
            if (!Object.hasOwn(_orig, key)) {
              _orig = { ..._orig, [key]: oldVal ?? null };
              if (oldVal === undefined) {
                _newKeys.push(key);
              }
            } else if (
              originalRecord &&
              (areEqualShallow(originalRecord[key], newVal) || (originalRecord[key] === undefined && isEmpty(newVal)))
            ) {
              _orig = { ..._orig, [key]: undefined };
              const index = _newKeys.indexOf(key);
              if (index !== -1) {
                _newKeys.splice(index, 1);
              }
            }
          }
          // @ts-expect-error newVal
          currentRecord[key] = newVal;
        }
      });
      if (keys(_orig).filter((key) => _orig[key] !== undefined).length === 0) {
        currentRecord._orig = undefined;
        currentRecord._status = originalRecord._status;
        delete this.getState().originalRows[id];
      } else {
        currentRecord._orig = _orig;
        currentRecord._status = 'U';
      }
      if (_newKeys.length) {
        currentRecord._newKeys = _newKeys;
      } else {
        currentRecord._newKeys = undefined;
      }
      _currentRecord = currentRecord;
    } else {
      _currentRecord = {
        ..._currentRecord,
        ...partialRecord,
        _status: 'I',
      };
    }
    return _currentRecord;
  };

  updateRow = (id: string, partialRecord: Partial<T>, skipDirty = false) => {
    this.setRow(id, this.processUpdateRow(id, partialRecord, skipDirty));
  };

  setValue = <K extends keyof T>(key: K, value: T[K] | undefined, rowId?: string) => {
    const id = rowId ?? this.currentRowId();
    if (!id) {
      showError(`Cannot set value for '${key as string}'! Missing current row in store ${this.displayName}!`);
      throw Error(`currentRowId is null!`);
    }
    this.updateRow(id, { [key]: value } as Partial<T>);
  };

  getValue = <K extends keyof T>(key: K, rowIndex = -1): T[K] | undefined => {
    let id = undefined;
    if (rowIndex > -1) {
      id = this.rowIdAtIndex(rowIndex);
    } else {
      id = this.currentRowId();
    }
    return this.getRowValue(id, key);
  };

  getRowValue = <K extends keyof T>(id: string | undefined, key: K): T[K] | undefined => {
    if (this.status() !== 'ok') return undefined;
    if (!id) return undefined;
    return this.row(id)[key] as T[K] | undefined;
  };

  // row selection related methods
  selectedRowIds = (): string[] => {
    return keys(this.getState().selected ?? EMPTY_OBJECT);
  };

  selectedRowsSize = () => {
    return this.selectedRowIds().length;
  };

  selectedRows = (): ReadonlyArray<Row<T>> => {
    if (this.status() === 'ok') {
      return this.selectedRowIds().map(this.row);
    }
    return EMPTY_ARRAY;
  };

  selectRow = (id: string) => {
    this.getState().selected[id] = true;
  };

  selectRows = (ids: string[]) => {
    const selection = {
      ...this.getState().selected,
    };
    ids.forEach((id) => {
      selection[id] = true;
    });
    this.getState().selected = selection;
  };

  isSelected = (id: string) => {
    return !!this.getState().selected[id];
  };

  hasRow = (id: string) => {
    return this.rowIds().includes(id);
  };

  deSelectRow = (id: string) => {
    delete this.getState().selected[id];
  };

  deSelectAll = () => {
    this.getState().selected = {};
  };

  selectAll = () => {
    const ids = this.rowIds();
    const selection = ids.reduce(
      (map, id) => {
        map[id] = true;
        return map;
      },
      {} as Record<string, boolean>,
    );
    this.getState().selected = selection;
  };

  // errors related methods

  setError = ({
    attribute,
    rowId,
    errorMessage,
    source = 'Controller',
  }: {
    attribute: StringKeyof<T>;
    rowId: string;
    errorMessage?: string;
    source: ErrorSource;
  }) => {
    if (attribute && rowId) {
      if (isEmpty(errorMessage)) {
        this.clearError({ attribute, rowId, source });
      } else {
        if (!this.getState().fieldErrors[rowId]) {
          this.getState().fieldErrors[rowId] = {};
        }
        const err = this.getError(attribute, rowId);
        if (err) {
          this.getState().fieldErrors[rowId][attribute] = { ...err, [source]: errorMessage };
        } else {
          this.getState().fieldErrors[rowId][attribute] = { [source]: errorMessage };
        }
      }
    }
  };

  clearError = ({
    attribute,
    rowId,
    source = 'Controller',
  }: {
    attribute: StringKeyof<T>;
    rowId: string;
    source: ErrorSource;
  }) => {
    if (rowId && attribute && source) {
      const err = this.getError(attribute, rowId);
      if (err?.[source]) {
        delete this.getState().fieldErrors[rowId][attribute];
      }
    }
  };

  getError = (attribute: StringKeyof<T>, id: string): Partial<Record<ErrorSource, string>> | undefined => {
    return this.getState().fieldErrors[id]?.[attribute];
  };

  getAllErrors = (): string | undefined => {
    const errors = this.getState().fieldErrors;
    const recordIds = this.rowIds();
    const messages: string[] = [];
    keys(errors).forEach((rId) => {
      const index = recordIds.indexOf(rId);
      if (index !== -1) {
        const msg: string[] = [];
        keys(errors[rId]).forEach((attr) => {
          Object.values(errors[rId]?.[attr] ?? {}).forEach((m) => {
            msg.push(m ?? '');
          });
        });
        if (msg.length) {
          messages.push(`Row ${index + 1}: ${msg.join(', ')}`);
        }
      }
    });
    return messages.join('\n');
  };

  hasError = (attribute: StringKeyof<T>, id: string): boolean => {
    return !!this.getError(attribute, id);
  };

  hasErrors = (): boolean => {
    const errorMap = this.getState().fieldErrors;
    const errors =
      errorMap &&
      keys(errorMap).filter((key) => {
        return keys(errorMap[key]).length > 0;
      });
    return errors && errors.length > 0;
  };

  getSize = () => {
    return this.rowIds().length;
  };

  replaceClientId = (clientId: string, newId: string, postedServerRecord: DBRow<T>, originalRecord?: DBRow<T>) => {
    const recordsOrder = updateValue(this.rowIds(), clientId, newId);
    this.setRowIds(recordsOrder);

    if (this.isSelected(clientId)) {
      this.deSelectRow(clientId);
      this.selectRow(newId);
    }

    const newRecords = replaceKeyAndValue(clientId, newId, postedServerRecord, this.rows());
    this.setRows(newRecords);
    if (this.currentRowId() === clientId) {
      this.setCurrentRowId(newId, true);
    }
    // to handle insert case when server delay and user has changed value before receiving res
    if (postedServerRecord._status === 'U' && originalRecord) {
      const newOriginalRecords = replaceKeyAndValue<T>(clientId, newId, originalRecord, this.originalRows()) as Record<
        string,
        DBRow<T>
      >;
      this.setOriginalRows(newOriginalRecords);
    }
  };

  save = async (
    {
      silent = false,
      feedback = this.feedback,
      batchCallback,
      cancelBatch,
    }: {
      silent?: boolean;
      feedback?: 'NONE' | string;
      batchCallback?: () => void;
      cancelBatch?: () => void;
    } = { silent: false },
  ): Promise<boolean> => {
    touch();
    if (this.transient) {
      showError(`Transient Store [${this.alias}] cannot be saved!`);
      cancelBatch?.();
      return false;
    }
    if (this.isBusy()) {
      showError('Store is busy... try again later!');
      cancelBatch?.();
      return false;
    }
    const dirtyRecords = this.dirtyRows().filter((r) => r._status !== 'N');
    if (dirtyRecords.length === 0) {
      if (!silent) showWarning('No changes to post!');
      batchCallback?.();
      return false;
    }

    if (this.hasErrors()) {
      showError(
        `You must resolve all the validation errors before submitting it.

${this.getAllErrors()}
`,
      );
      cancelBatch?.();
      return false;
    }

    // if (Logger.isLogEnabled()) {
    //   Logger.log({
    //     itemType: this.ds,
    //     itemId: this.itemId,
    //     status: 'info',
    //     msg: `Posting dirty rows: ${stringify(this.getDirtyRecordsForLog())}`,
    //   });
    // }

    this.setIsPosting(true);

    try {
      await this.init();
      const { datasourceId } = this;
      const rows = this.getRowsToPost(dirtyRecords) as DBRow<T>[];
      const request: DSPost<T> = {
        datasourceId,
        rows,
      };

      await this.pubsub.pub('OnBeforePost', { request });
      const responseData = await postData<T>({
        rows,
        datasourceId,
      });

      if (
        dirtyRecords.length > 20 &&
        !dirtyRecords.find((r) => r._status !== 'I') &&
        dirtyRecords.length === this.getSize() &&
        dirtyRecords.length === responseData.length
      ) {
        // all records are new and we have the same number of records in the response as we sent
        // so we can assume that the response is in the same order as the request
        // and we can replace the records in the store with the response
        // this is a performance optimization - bulk upload case
        await this.clearBeforeRefresh(() => this.processServerResponse(responseData));
      } else {
        this.populateId(responseData);
        dirtyRecords.forEach((dirtyRecord) => {
          const id = dirtyRecord._cid || dirtyRecord._id;
          if (id) {
            const currentRecord = this.row(id) as Row<T>;
            if (dirtyRecord._status === 'D') {
              this.deleteFromStore(id);
            } else {
              const postedServerRecord = responseData.find((record) => {
                return (record._cid && record._cid === id) || (record._id && record._id === id);
              }) as DBRow<T>;
              const clientId = postedServerRecord._cid;
              const newId = postedServerRecord._id;
              postedServerRecord._cid = undefined;
              if (dirtyRecord === currentRecord) {
                if (dirtyRecord._cid && newId && clientId) {
                  this.replaceClientId(clientId, newId, postedServerRecord);
                } else {
                  this.setRow(id, postedServerRecord);
                  this.removeOriginalRow(id);
                }
              } else {
                // user has changed data after hitting save btn before receiving server response
                const newRecord = { ...postedServerRecord };
                const _orig = currentRecord._orig;
                if (_orig) {
                  newRecord._orig = { ..._orig };
                  (keys(_orig) as (keyof T)[]).forEach((key) => {
                    if (newRecord[key] !== currentRecord[key]) {
                      newRecord._status = 'U';
                      // @ts-expect-error key is of type keyof T
                      newRecord[key] = currentRecord[key];
                      if (newRecord._orig) {
                        newRecord._orig[key] = postedServerRecord[key];
                      }
                    }
                  });
                  this.setRow(id, newRecord);
                  this.setOriginalRow(id, postedServerRecord);
                }
                if (dirtyRecord._status === 'I') {
                  newRecord._orig = {};
                  (keys(dirtyRecord) as (keyof T)[]).forEach((key) => {
                    if (dirtyRecord[key] !== currentRecord[key]) {
                      newRecord._status = 'U';
                      // @ts-expect-error key is of type keyof T
                      newRecord[key] = currentRecord[key];
                      if (newRecord._orig) {
                        newRecord._orig[key] = postedServerRecord[key];
                      }
                    }
                  });
                  if (clientId && newId && newRecord) {
                    this.replaceClientId(clientId, newId, newRecord, postedServerRecord);
                  }
                }
              }
            }
          }
        });
      }

      if (feedback !== 'NONE') {
        const msg = feedback
          ? feedback.replace('#{count}', `${responseData.length}`)
          : `${responseData.length} row${responseData.length === 1 ? '' : 's'} posted`;

        showSuccess(msg);
      }

      return true;
    } catch (e) {
      if (!(e instanceof AbortError)) {
        console.error(e);
        showError(`Unexpected error while posting data: ${getErrorMessage(e)}`);
      }
      return false;
    } finally {
      this.setIsPosting(false);
    }
  };

  deleteSelectedRecords = async () => {
    const records: string[] = this.selectedRowIds();
    const all = [];
    for (let i = 0; i < records.length; i++) {
      all.push(this.deleteRow(records[i]));
    }
    if (all.length) {
      await Promise.all(all);
    }
  };

  copyRecord = async (targetStore: Store<T>, createAsNew?: boolean, addAfter?: string) => {
    const sourceRecord = this.currentRow();
    const targetRecord = targetStore.currentRow();
    if (!sourceRecord) return;
    if (!targetStore) return;
    if (!(targetRecord || createAsNew)) return;
    const row: Row<T> = {};
    await targetStore.init();
    const primaryKeyAttributes = targetStore.pkAttributes();
    const primaryAttributesCodes = primaryKeyAttributes.map((attribute) => attribute.code);
    const targetAttributes = targetStore.attributes();
    const targetAttributeCodes = targetAttributes.map((attribute) => attribute.code);
    (keys(sourceRecord) as StringKeyof<T>[]).forEach(async (key) => {
      if (targetAttributeCodes.includes(key)) {
        if (!(EXCLUDE_ATTRIBUTES.includes(key) || primaryAttributesCodes.includes(key))) {
          // @ts-expect-error key is of type keyof T
          row[key] = sourceRecord[key];
        }
      }
    });
    if (createAsNew) {
      await targetStore.createNew({ partialRecord: row, status: 'I', addAfter });
    } else {
      const targetRecordId = targetStore.currentRowId();
      if (targetRecordId) targetStore.updateRow(targetRecordId, row);
    }
  };

  insertBulk = async (rows: Row<T>[], insertOnTop = false): Promise<void> => {
    const newOrder: string[] = [];
    const newRows = rows.reduce(
      (m, r) => {
        let id = this.rowId(r);
        if (id === 'MISSING_ROW_ID') {
          id = this.newRecordID();
        }
        newOrder.push(id);
        const row = { ...r, _cid: id, _status: r._status ?? 'I' } as NewRow<T>;
        m[id] = row;
        return m;
      },
      {} as Record<string, Row<T>>,
    );
    const order = this.rowIds();

    this.setRows({ ...this.rows(), ...newRows });
    this.setRowIds(insertOnTop ? [...newOrder, ...order] : [...order, ...newOrder]);
    this.setCurrentRowId(newOrder[0]);
  };

  createNewBulk = async (rows: T[], insertOnTop = false): Promise<void> => {
    const newOrder: string[] = [];
    const newRows = rows.reduce(
      (m, r) => {
        const _cid = this.newRecordID();
        newOrder.push(_cid);
        const row = {
          ...r,
          _status: 'I',
          _cid,
          _id: undefined,
          _orig: undefined,
          _newKeys: undefined,
          _ca: undefined,
          _ov: undefined,
        } as NewRow<T>;
        m[_cid] = row;
        return m;
      },
      {} as Record<string, Row<T>>,
    );
    const order = this.rowIds();
    this.setRows({ ...this.rows(), ...newRows });
    this.setRowIds(insertOnTop ? [...newOrder, ...order] : [...order, ...newOrder]);
    this.setCurrentRowId(newOrder[0]);
  };
}

const replaceKeyAndValue = <T extends object>(
  oldKey: string,
  newKey: string,
  newValue: Row<T>,
  o: Record<string, Row<T>>,
): Record<string, Row<T>> => {
  const _obj = { ...o };
  delete _obj[oldKey];
  _obj[newKey] = newValue;
  return _obj;
};

const updateValue = (a: string[], oldValue: string, newValue: string): string[] => {
  const _a: string[] = [...a];
  const index = _a.indexOf(oldValue);
  if (index !== -1) {
    _a[index] = newValue;
  }
  return _a;
};

async function fetchData<T extends object>({
  datasourceId,
  query,
}: {
  datasourceId: string;
  query: Query<T>;
}): Promise<DBRow<T>[]> {
  try {
    const response = await fetch(`/api/ds`, {
      credentials: 'include',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: stringify({
        ds: datasourceId,
        query,
        debug,
      }),
    });
    const { status, message, rows, count } = await response.json();
    if (status === 'ERROR') {
      showError(message ?? 'Unknown error');
      return [];
    }
    return query.countOnly ? count : rows;
  } catch (e) {
    if (e instanceof AbortError) {
      return [];
    }
    throw e;
  }
}

async function postData<T extends object>({
  rows,
  datasourceId,
}: {
  rows: Row<T>[];
  datasourceId: string;
}): Promise<DBRow<T>[]> {
  const response = await fetch(`/api/ds`, {
    credentials: 'include',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: stringify({
      ds: datasourceId,
      rows,
      debug,
    }),
  });
  const {
    status,
    message,
    rows: updatedRows,
  } = (await response.json()) as {
    status: string;
    message?: string;
    rows: DBRow<T>[];
    elapsed?: number;
    params?: unknown[];
    sql?: string;
  };
  if (status === 'ERROR') {
    showError(message ?? 'Unknown error');
    throw new AbortError();
  }
  return updatedRows;
}

export function useStore<T extends object>(props: StoreProps<T>): Store<T> {
  let store = StoreClass.get<T>(props);
  if (!store) {
    store = StoreClass.createSync<T>(props);
  }
  return store;
}
