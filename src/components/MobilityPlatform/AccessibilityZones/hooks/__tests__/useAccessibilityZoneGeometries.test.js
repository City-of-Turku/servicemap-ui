import React from 'react';
import { render, waitFor } from '@testing-library/react';
import useAccessibilityZoneGeometries from '../useAccessibilityZoneGeometries';
import { useMobilityPlatformContext } from '../../../../../context/MobilityPlatformContext';
import { fetchMobileUnitGeometries } from '../../../mobilityPlatformRequests/mobilityPlatformRequests';

jest.mock('../../../../../context/MobilityPlatformContext', () => ({
  useMobilityPlatformContext: jest.fn(),
}));
jest.mock('../../../mobilityPlatformRequests/mobilityPlatformRequests', () => ({
  fetchMobileUnitGeometries: jest.fn(),
}));

const coords = [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]];

const TestComponent = () => {
  useAccessibilityZoneGeometries();
  return null;
};

const renderWithSelections = selections => {
  const setSelections = jest.fn();
  useMobilityPlatformContext.mockReturnValue({
    accessibilityZoneSelections: selections,
    setAccessibilityZoneSelections: setSelections,
  });
  render(<TestComponent />);
  return setSelections;
};

describe('useAccessibilityZoneGeometries', () => {
  beforeEach(() => {
    fetchMobileUnitGeometries.mockReset();
  });

  it('adds the fetched geometries to the selected group and drops areas without geometry', async () => {
    fetchMobileUnitGeometries.mockResolvedValue([{ id: '1', geometry_coords: coords }]);
    const walking = { kulkumuoto: 'Kävely 4,6 km/h' };
    const group = {
      id: 'busStops-Kauppatori',
      areas: [{ id: '1', extra: { ...walking, minuutit: 5 } }, { id: '2', extra: { ...walking, minuutit: 10 } }],
      modes: [{ transport: 'walking', minutes: [5, 10], speed: '4,6 km/h' }],
    };
    const other = { id: 'busStops-Kohmo', areas: [{ id: '3', geometry_coords: coords }] };
    const setSelections = renderWithSelections([group, other]);

    await waitFor(() => expect(setSelections).toHaveBeenCalledTimes(1));
    expect(fetchMobileUnitGeometries).toHaveBeenCalledTimes(1);
    expect(fetchMobileUnitGeometries.mock.calls[0][0]).toEqual(['1', '2']);

    const update = setSelections.mock.calls[0][0];
    expect(update([group, other])).toEqual([
      {
        ...group,
        areas: [{ ...group.areas[0], geometry_coords: coords }],
        modes: [{ transport: 'walking', minutes: [5], speed: '4,6 km/h' }],
        missingAreas: true,
      },
      other,
    ]);
    // The group was deselected while fetching.
    expect(update([other])).toEqual([other]);
  });

  it('does not fetch groups that already have geometries or failed to load', () => {
    renderWithSelections([
      { id: 'a', areas: [{ id: '1', geometry_coords: coords }] },
      { id: 'b', areas: [{ id: '2' }], geometryError: true },
    ]);
    expect(fetchMobileUnitGeometries).not.toHaveBeenCalled();
  });

  it('marks the group when its geometries can not be fetched', async () => {
    fetchMobileUnitGeometries.mockRejectedValue(new Error('status 500'));
    const warn = jest.spyOn(console, 'warn').mockImplementation(() => {});
    const group = { id: 'a', areas: [{ id: '1' }] };
    const setSelections = renderWithSelections([group]);

    await waitFor(() => expect(setSelections).toHaveBeenCalledTimes(1));
    expect(setSelections.mock.calls[0][0]([group])).toEqual([{ ...group, geometryError: true }]);
    warn.mockRestore();
  });
});
