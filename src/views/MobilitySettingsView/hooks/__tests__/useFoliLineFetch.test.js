import { act, render, waitFor } from '@testing-library/react';
import React, { useState } from 'react';
import { renderHook } from '../../../../../jestUtils';
import { useMobilityPlatformContext } from '../../../../context/MobilityPlatformContext';
import useFoliLineFetch from '../useFoliLineFetch';
import {
  fetchMobilityMapDataOrThrow,
} from '../../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests';

jest.mock('../../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests', () => ({
  fetchMobilityMapDataOrThrow: jest.fn(),
}));
jest.mock('../../../../context/MobilityPlatformContext', () => ({
  useMobilityPlatformContext: jest.fn(),
}));

// The lines are kept in the state of the test component instead of the context.
const useLinesInState = () => {
  const [foliLines, setFoliLines] = useState([]);
  return { foliLines, setFoliLines };
};

const route = (shortName, directionId) => ({
  id: `${shortName}-${directionId}`,
  geometry_coords: [[60.45, 22.26], [60.46, 22.27]],
  extra: { route_short_name: shortName, route_long_name: `Route ${shortName}`, direction_id: directionId },
});

describe('useFoliLineFetch', () => {
  let warn;

  beforeEach(() => {
    fetchMobilityMapDataOrThrow.mockReset();
    useMobilityPlatformContext.mockImplementation(useLinesInState);
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => warn.mockRestore());

  it('does not fetch the lines until they are shown', () => {
    const { result } = renderHook(({ showData }) => useFoliLineFetch(showData), { initialProps: { showData: false } });

    expect(fetchMobilityMapDataOrThrow).not.toHaveBeenCalled();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.foliLineList).toEqual([]);
  });

  it('is loading until the lines have been fetched, and then fetches them only once', async () => {
    let resolve;
    fetchMobilityMapDataOrThrow.mockReturnValue(new Promise(res => { resolve = res; }));
    const { result, rerender } = renderHook(({ showData }) => useFoliLineFetch(showData), { initialProps: { showData: true } });

    expect(result.current.isLoading).toBe(true);
    await act(async () => resolve([route('10', 0), route('2', 0), route('2', 1)]));

    expect(result.current.isLoading).toBe(false);
    expect(result.current.hasError).toBe(false);
    expect(result.current.foliLineList.map(line => line.shortName)).toEqual(['2', '10']);
    rerender({ showData: false });
    rerender({ showData: true });
    expect(fetchMobilityMapDataOrThrow).toHaveBeenCalledTimes(1);
  });

  it('is loading already on the first render after the lines are shown', () => {
    fetchMobilityMapDataOrThrow.mockReturnValue(new Promise(() => {}));
    const renders = [];
    const { rerender } = renderHook(({ showData }) => {
      const value = useFoliLineFetch(showData);
      renders.push(value.isLoading);
      return value;
    }, { initialProps: { showData: false } });

    renders.length = 0;
    rerender({ showData: true });
    expect(renders[0]).toBe(true);
  });

  it('is not loading when the fetch returns no lines', async () => {
    fetchMobilityMapDataOrThrow.mockResolvedValue([]);
    const { result } = renderHook(({ showData }) => useFoliLineFetch(showData), { initialProps: { showData: true } });

    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.hasError).toBe(false);
    expect(result.current.foliLineList).toEqual([]);
  });

  it('reports an error and fetches the lines again on retry', async () => {
    fetchMobilityMapDataOrThrow.mockRejectedValueOnce(new Error('500'));
    const { result } = renderHook(({ showData }) => useFoliLineFetch(showData), { initialProps: { showData: true } });

    await waitFor(() => expect(result.current.hasError).toBe(true));
    expect(result.current.isLoading).toBe(false);

    fetchMobilityMapDataOrThrow.mockResolvedValueOnce([route('1', 0)]);
    await act(async () => result.current.retryFoliLineFetch());

    await waitFor(() => expect(result.current.foliLineList).toHaveLength(1));
    expect(result.current.hasError).toBe(false);
  });

  it('keeps the lines when the settings view is left before they have been fetched', async () => {
    let resolve;
    // Like a real request, the fetch fails if it is aborted.
    fetchMobilityMapDataOrThrow.mockImplementation((options, signal) => new Promise((res, reject) => {
      resolve = res;
      signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
    }));
    const setFoliLines = jest.fn();
    useMobilityPlatformContext.mockReturnValue({ foliLines: [], setFoliLines });
    const Settings = () => {
      useFoliLineFetch(true);
      return null;
    };
    const { unmount } = render(<Settings />);

    unmount();
    const lines = [route('1', 0)];
    await act(async () => resolve(lines));

    expect(setFoliLines).toHaveBeenCalledWith(lines);
  });
});
