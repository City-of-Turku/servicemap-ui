/* eslint-disable global-require */
let fetchWrapper;
let HttpClient;
let fetchAdministrativeDistricts;

beforeAll(() => {
  // API root is read from the environment when the config module is loaded
  process.env.SERVICEMAP_API = 'http://servicemap.test';
  process.env.SERVICEMAP_API_VERSION = '/v2';
  fetchWrapper = require('../fetch').default;
  HttpClient = require('../../newFetch/HTTPClient').default;
  fetchAdministrativeDistricts = require('../../../views/AddressView/utils/fetchAdministrativeDistricts').default;
});

const okResponse = body => Promise.resolve({ status: 200, ok: true, json: () => Promise.resolve(body) });
const abortError = () => Object.assign(new Error('aborted'), { name: 'AbortError' });
// Fetch that never resolves but rejects when its signal is aborted
const hangingFetch = (url, { signal }) => new Promise((resolve, reject) => {
  signal.addEventListener('abort', () => reject(abortError()));
});

describe('fetch utility error handling', () => {
  const originalFetch = global.fetch;
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('aborts a stalled request after timeout and calls onError', async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn(hangingFetch);
    const onError = jest.fn();
    const promise = fetchWrapper({}, null, null, onError, null, 'district');
    jest.advanceTimersByTime(30001);
    await promise;
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('reports failure of a following page instead of returning partial data', async () => {
    global.fetch = jest.fn()
      .mockReturnValueOnce(okResponse({ results: [{ id: 1 }], next: 'http://next' }))
      .mockReturnValueOnce(Promise.resolve({ status: 500, ok: false, json: () => Promise.resolve({}) }));
    const onError = jest.fn();
    const result = await fetchWrapper({}, null, null, onError, () => {}, 'district');
    expect(result).toBeUndefined();
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it('fetchAdministrativeDistricts resolves to an empty list when the fetch fails', async () => {
    global.fetch = jest.fn(() => Promise.reject(new TypeError('Failed to fetch')));
    await expect(fetchAdministrativeDistricts([22.27, 60.45])).resolves.toEqual([]);
  });
});

describe('HttpClient', () => {
  const originalFetch = global.fetch;
  afterEach(() => {
    global.fetch = originalFetch;
    jest.useRealTimers();
  });

  it('uses a fresh AbortController after a timeout abort', async () => {
    jest.useFakeTimers();
    global.fetch = jest.fn(hangingFetch);
    const client = new HttpClient('http://test', 'servicemap');
    client.timeoutTimer = 100;
    const failed = client.get('search', { q: 'a' });
    const expectation = expect(failed).rejects.toThrow();
    jest.advanceTimersByTime(101);
    await expectation;

    jest.useRealTimers();
    global.fetch = jest.fn(() => okResponse({ results: [1], count: 1 }));
    await expect(client.get('search', { q: 'a' })).resolves.toEqual([1]);
  });

  it('re-arms the timeout for later requests and rejects on error statuses', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 502, json: () => Promise.resolve({}) }));
    const client = new HttpClient('http://test', 'servicemap');
    await expect(client.get('search', { q: 'a' })).rejects.toThrow('502');
    expect(client.timeout).toBeNull();
    expect(client.getStatus()).toBe('error');
  });
});
