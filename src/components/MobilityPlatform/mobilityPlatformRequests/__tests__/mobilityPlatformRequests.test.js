import {
  fetchMobileUnitGeometries,
  fetchMobilityDataWithoutGeometry,
  fetchMobilityMapData,
  fetchMobilityMapDataOrThrow,
} from '../mobilityPlatformRequests';

const mockResponse = results => Promise.resolve({ json: () => Promise.resolve({ results }) });

describe('fetchMobilityMapData geometry filtering', () => {
  const originalFetch = global.fetch;
  let setData;

  beforeEach(() => {
    setData = jest.fn();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  const fetchWith = async results => {
    global.fetch = jest.fn(() => mockResponse(results));
    await fetchMobilityMapData({ type_name: 'Test' }, setData);
    return setData.mock.calls[0][0];
  };

  it('keeps point geometries with numeric lat and lon', async () => {
    const items = [{ id: 1, geometry_coords: { lat: 60.45, lon: 22.27 } }];
    expect(await fetchWith(items)).toEqual(items);
  });

  it('keeps line and polygon geometries given as non-empty arrays', async () => {
    const items = [
      { id: 1, geometry_coords: [[60.447, 22.270], [60.448, 22.271]] },
      { id: 2, geometry_coords: [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]] },
    ];
    expect(await fetchWith(items)).toEqual(items);
  });

  it('drops items with missing, empty or invalid geometry', async () => {
    const valid = { id: 1, geometry_coords: { lat: 60.45, lon: 22.27 } };
    const items = [
      valid,
      { id: 2 },
      { id: 3, geometry_coords: null },
      { id: 4, geometry_coords: '' },
      { id: 5, geometry_coords: [] },
      { id: 6, geometry_coords: { lat: 60.45 } },
      { id: 7, geometry_coords: { lat: '60.45', lon: '22.27' } },
    ];
    expect(await fetchWith(items)).toEqual([valid]);
  });

  it('drops arrays with empty or malformed contents', async () => {
    const valid = { id: 1, geometry_coords: [[60.447, 22.27], [60.448, 22.271]] };
    const items = [
      valid,
      { id: 2, geometry_coords: [[]] },
      { id: 3, geometry_coords: [[null, null]] },
      { id: 4, geometry_coords: [[60.4]] },
      { id: 5, geometry_coords: [[60.447, 22.27], []] },
      { id: 6, geometry_coords: [[[]]] },
    ];
    expect(await fetchWith(items)).toEqual([valid]);
  });

  it('drops non-finite and out-of-range coordinates', async () => {
    const valid = { id: 1, geometry_coords: { lat: 60.45, lon: 22.27 } };
    const items = [
      valid,
      { id: 2, geometry_coords: { lat: NaN, lon: 22.27 } },
      { id: 3, geometry_coords: { lat: 60.45, lon: Infinity } },
      { id: 4, geometry_coords: { lat: 160.45, lon: 22.27 } },
      { id: 5, geometry_coords: [[NaN, 22.27], [60.4, 22.2]] },
    ];
    expect(await fetchWith(items)).toEqual([valid]);
  });

  it('returns an empty list when results are missing', async () => {
    expect(await fetchWith(undefined)).toEqual([]);
  });

  it('passes the query params and abort signal to fetch', async () => {
    const { signal } = new AbortController();
    global.fetch = jest.fn(() => mockResponse([]));
    await fetchMobilityMapData({ type_name: 'Test' }, setData, signal);
    const [url, init] = global.fetch.mock.calls[0];
    expect(url).toContain('/mobility_data/mobile_units?');
    expect(url).toContain('type_name=Test');
    expect(init.signal).toBe(signal);
  });

  it('follows pagination and combines results from all pages before filtering', async () => {
    const nextUrl = 'http://api.test/mobility_data/mobile_units?page=2';
    const first = { id: 1, geometry_coords: { lat: 60.45, lon: 22.27 } };
    const second = { id: 2, geometry_coords: { lat: 60.46, lon: 22.28 } };
    const invalid = { id: 3, geometry_coords: [] };
    const pages = [
      { count: 3, next: nextUrl, results: [first, invalid] },
      { count: 3, next: null, results: [second] },
    ];
    global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve(pages[global.fetch.mock.calls.length - 1]) }));
    const { signal } = new AbortController();
    await fetchMobilityMapData({ type_name: 'Test' }, setData, signal);
    expect(global.fetch).toHaveBeenCalledTimes(2);
    expect(global.fetch.mock.calls[1][0]).toBe(nextUrl);
    expect(global.fetch.mock.calls[1][1].signal).toBe(signal);
    expect(setData).toHaveBeenCalledTimes(1);
    expect(setData).toHaveBeenCalledWith([first, second]);
  });

  it('warns and does not set data when the request fails', async () => {
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    global.fetch = jest.fn(() => Promise.reject(new Error('network down')));
    await fetchMobilityMapData({ type_name: 'Test' }, setData);
    expect(setData).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith('network down');
    warn.mockRestore();
  });
});

describe('accessibility zone requests', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('fetches a list without filtering out items without geometry', async () => {
    const items = [{ id: 1, name_fi: 'Kauppatori', extra: { minuutit: 5 } }];
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve({ results: items }) }));

    expect(await fetchMobilityDataWithoutGeometry({ type_name: 'Test', only: 'name_fi,extra' })).toEqual(items);
    expect(global.fetch.mock.calls[0][0]).toContain('only=name_fi%2Cextra');
  });

  it('fetches geometries by id and drops invalid ones', async () => {
    const units = {
      a: { id: 'a', geometry_coords: [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]] },
      b: { id: 'b', geometry_coords: '' },
    };
    global.fetch = jest.fn(url => {
      const id = url.match(/mobile_units\/(\w+)\//)[1];
      return Promise.resolve({ ok: true, json: () => Promise.resolve(units[id]) });
    });

    expect(await fetchMobileUnitGeometries(['a', 'b'])).toEqual([units.a]);
    expect(global.fetch.mock.calls[0][0]).toContain('latlon=true');
  });

  it('returns the units with valid geometry', async () => {
    const line = { id: 'a', geometry_coords: [[60.1, 22.1], [60.2, 22.2]] };
    global.fetch = jest.fn(() => Promise.resolve({
      ok: true, json: () => Promise.resolve({ results: [line, { id: 'b', geometry_coords: '' }] }),
    }));

    expect(await fetchMobilityMapDataOrThrow({ type_name: 'FoliRoute', latlon: true })).toEqual([line]);
    expect(global.fetch.mock.calls[0][0]).toContain('type_name=FoliRoute');
  });

  it('rejects when fetching the map data fails, instead of returning an empty list', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) }));
    await expect(fetchMobilityMapDataOrThrow({ type_name: 'FoliRoute' })).rejects.toThrow('500');
  });

  it('rejects when fetching the list fails, instead of returning an empty list', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 500, json: () => Promise.resolve({}) }));
    await expect(fetchMobilityDataWithoutGeometry({ type_name: 'Test' })).rejects.toThrow('500');
  });

  it('leaves out the geometries that fail to load', async () => {
    const unit = { id: 'a', geometry_coords: [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]] };
    global.fetch = jest.fn(url => (url.includes('/a/')
      ? Promise.resolve({ ok: true, json: () => Promise.resolve(unit) })
      : Promise.resolve({ ok: false, status: 400 })));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    expect(await fetchMobileUnitGeometries(['a', 'b'])).toEqual([unit]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('400'));
    warn.mockRestore();
  });

  it('rejects when fetching all geometries fails', async () => {
    global.fetch = jest.fn(() => Promise.resolve({ ok: false, status: 404 }));
    await expect(fetchMobileUnitGeometries(['a', 'b'])).rejects.toThrow('404');
  });

  it('rejects when a geometry request is aborted, instead of returning a partial result', async () => {
    const unit = { id: 'a', geometry_coords: [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]] };
    const abortError = new Error('The operation was aborted.');
    abortError.name = 'AbortError';
    global.fetch = jest.fn(url => (url.includes('/a/')
      ? Promise.resolve({ ok: true, json: () => Promise.resolve(unit) })
      : Promise.reject(abortError)));

    await expect(fetchMobileUnitGeometries(['a', 'b'])).rejects.toBe(abortError);
  });
});
