import { describe, test, expect, beforeEach, vi, type MockedFunction, afterEach } from 'vitest';
import { StoreClass } from '@/lib/core/client/store';
import type { Store, StoreProps } from '@/lib/core/common/types/Store';
import { getTestRow, TestDS, type TestDataSourceType } from '@/lib/core/server/ds/__tests__/sample-ds';

function mockFetchJson<T>(data: T): Response {
  return {
    ok: true,
    status: 200,
    json: async () => data,
    // You can stub other Response methods/properties if needed
  } as unknown as Response;
}

const props: StoreProps<TestDataSourceType> = {
  datasourceId: 'test',
  alias: 'test',
  limit: 10,
  includeCount: false,
  autoQuery: false,
  page: 'test',
};

const baseRequest = {
  debug: false,
  ds: 'test',
  query: {
    limit: 10,
    offset: 0,
  },
};
describe('store', () => {
  let store: Store<TestDataSourceType>;
  let requestSent: unknown;

  beforeEach(async () => {
    vi.stubGlobal('fetch', vi.fn());
    (fetch as MockedFunction<typeof fetch>).mockImplementation(
      async (input: string | URL | Request, init?: RequestInit) => {
        requestSent = JSON.parse((init?.body as string) ?? '{}');
        if (input === '/api/attributes') {
          return mockFetchJson({ status: 'OK', attributes: TestDS.attributes });
        }
        if (input === '/api/ds') {
          return mockFetchJson({ status: 'OK', rows: [getTestRow(1), getTestRow(2)] });
        }
        return mockFetchJson({ status: 'ERROR', message: 'Not found' });
      },
    );
    store = StoreClass.createSync<TestDataSourceType>(props);
    // wait for store to be initialized
    await new Promise((resolve) => setTimeout(resolve, 0));
  });

  afterEach(() => {
    store.cleanup();
    vi.clearAllMocks();
  });

  test('should create a store', () => {
    expect(store).toBeInstanceOf(StoreClass);
    expect(requestSent).toEqual({ ds: 'test' });
  });
  test('should execute query', async () => {
    await store.executeQuery();
    expect(requestSent).toEqual(baseRequest);
    expect(store.dbList().length).toBe(2);
  });

  test('should execute query with offset', async () => {
    await store.executeQuery({ query: { offset: 10 } });
    expect(requestSent).toEqual({ ...baseRequest, query: { ...baseRequest.query, offset: 10 } });
  });

  test('should execute query with limit', async () => {
    await store.executeQuery({ query: { limit: 20 } });
    expect(requestSent).toEqual({ ...baseRequest, query: { ...baseRequest.query, limit: 20 } });
  });

  test('should execute query with offset and limit', async () => {
    await store.executeQuery({ query: { offset: 10, limit: 20 } });
    expect(requestSent).toEqual({ ...baseRequest, query: { ...baseRequest.query, offset: 10, limit: 20 } });
  });

  test('should include smart filters', async () => {
    const filter = [{ roleCode: { is: 'admin' } }];
    store.setSmartSearchFilters(filter);
    await store.executeQuery();
    expect(requestSent).toEqual({
      ...baseRequest,
      query: { ...baseRequest.query, filter },
    });
  });

  test('should include header filters', async () => {
    const filter = { roleCode: { is: 'header' } };
    store.setHeaderFilter(filter);
    await store.executeQuery();
    expect(requestSent).toEqual({
      ...baseRequest,
      query: { ...baseRequest.query, filter: [filter] },
    });
  });

  test('should include header filters with multiple values', async () => {
    const filter1 = { roleCode: { is: 'header1' } };
    store.setHeaderFilter(filter1);
    const filter2 = { roleName: { is: 'header2' } };
    store.setHeaderFilter(filter2);
    await store.executeQuery();
    expect(requestSent).toEqual({
      ...baseRequest,
      query: { ...baseRequest.query, filter: [filter1, filter2] },
    });
  });
});
