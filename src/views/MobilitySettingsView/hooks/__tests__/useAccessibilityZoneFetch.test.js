import React from 'react';
import { act, render, waitFor } from '@testing-library/react';
import useAccessibilityZoneFetch from '../useAccessibilityZoneFetch';
import {
  fetchMobilityDataWithoutGeometry,
} from '../../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests';

jest.mock('../../../../components/MobilityPlatform/mobilityPlatformRequests/mobilityPlatformRequests', () => ({
  fetchMobilityDataWithoutGeometry: jest.fn(),
}));

const area = (name, kulkumuoto) => ({
  id: `${name}-${kulkumuoto}`, name_fi: name, extra: { minuutit: 5, kulkumuoto },
});

const busStopsOpen = { busStops: true, schools: false };

// renderHook is not available in this version of testing-library.
const renderHook = hook => {
  const result = { current: null };
  const TestComponent = () => {
    result.current = hook();
    return null;
  };
  render(<TestComponent />);
  return { result };
};

describe('useAccessibilityZoneFetch', () => {
  let warn;

  beforeEach(() => {
    fetchMobilityDataWithoutGeometry.mockReset();
    warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => warn.mockRestore());

  it('groups the bus stops when both content types have been fetched', async () => {
    fetchMobilityDataWithoutGeometry.mockImplementation(({ type_name: typeName }) => Promise.resolve(
      typeName.endsWith('Walking') ? [area('Kohmo', 'Kävely 4,6 km/h')] : [area('Kohmo', 'Pyöräily 15 km/h')],
    ));
    const { result } = renderHook(() => useAccessibilityZoneFetch(busStopsOpen));

    await waitFor(() => expect(result.current.accessibilityZoneGroups.busStops).toHaveLength(1));
    expect(result.current.accessibilityZoneGroups.busStops[0].modes.map(mode => mode.transport))
      .toEqual(['walking', 'cycling']);
    expect(result.current.accessibilityZoneErrors.busStops).toBe(false);
  });

  it('tells when a content type of a category fails and fetches only it again on retry', async () => {
    fetchMobilityDataWithoutGeometry.mockImplementation(({ type_name: typeName }) => (typeName.endsWith('Cycling')
      ? Promise.reject(new Error('status 500'))
      : Promise.resolve([area('Kohmo', 'Kävely 4,6 km/h')])));
    const { result } = renderHook(() => useAccessibilityZoneFetch(busStopsOpen));

    await waitFor(() => expect(result.current.accessibilityZoneErrors.busStops).toBe(true));
    expect(result.current.accessibilityZoneErrors.schools).toBe(false);
    // The list needs both content types.
    expect(result.current.accessibilityZoneGroups.busStops).toEqual([]);

    fetchMobilityDataWithoutGeometry.mockClear();
    fetchMobilityDataWithoutGeometry.mockResolvedValue([area('Kohmo', 'Pyöräily 15 km/h')]);
    act(() => result.current.retryAccessibilityZoneFetch());

    await waitFor(() => expect(result.current.accessibilityZoneGroups.busStops).toHaveLength(1));
    expect(result.current.accessibilityZoneErrors.busStops).toBe(false);
    expect(fetchMobilityDataWithoutGeometry).toHaveBeenCalledTimes(1);
    expect(fetchMobilityDataWithoutGeometry.mock.calls[0][0].type_name).toBe('BusStopAccessibilityAreaCycling');
  });
});
