/* eslint-disable react/prop-types -- stand-ins for the react-leaflet components */
import React from 'react';
import AccessibilityZones from '../AccessibilityZones';
import { useMobilityPlatformContext } from '../../../../context/MobilityPlatformContext';
import { getRenderWithProviders } from '../../../../../jestUtils';

jest.mock('react-leaflet', () => ({ useMap: () => ({}) }));
jest.mock('../../../../context/MobilityPlatformContext', () => ({
  useMobilityPlatformContext: jest.fn(),
}));
jest.mock('../hooks/useAccessibilityZoneGeometries', () => jest.fn());
jest.mock('../components/AccessibilityZoneSiteMarkers', () => () => <div data-site-markers />);
jest.mock('../../utils/utils', () => ({ fitPolygonsToBounds: jest.fn() }));
jest.mock('../../AccessiblePolygon', () => ({
  typeId, name, markerPosition, ...props
}) => {
  const { Polygon } = global.rL;
  return (
    <div data-area-marker={`${typeId}: ${name}`} data-marker-position={markerPosition?.join(',')}>
      {/* eslint-disable-next-line react/jsx-props-no-spreading */}
      <Polygon {...props} />
    </div>
  );
});

const coords = [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]];
const area = (id, minuutit, kulkumuoto) => ({
  id, name_fi: 'Kohmo', extra: { minuutit, kulkumuoto }, geometry_coords: coords,
});
const group = {
  id: 'busStops-Kohmo',
  name: 'Kohmo',
  areas: [area('1', 10, 'Kävely 4,6 km/h'), area('2', 5, 'Kävely 4,6 km/h')],
  modes: [{ transport: 'walking', minutes: [5, 10], speed: '4,6 km/h' }],
  legendMinutes: [5, 10],
};

const renderZones = mapType => getRenderWithProviders({ settings: { mapType } })(<AccessibilityZones />);

describe('<AccessibilityZones />', () => {
  beforeAll(() => {
    global.rL = {
      Pane: ({ name, children }) => <div data-pane={name}>{children}</div>,
      Polygon: ({ pathOptions, children }) => (
        <div
          data-polygon={pathOptions.color}
          data-interactive={String(pathOptions.interactive ?? true)}
          data-fill-opacity={pathOptions.fillOpacity}
        >
          {children}
        </div>
      ),
      Popup: ({ children }) => <div>{children}</div>,
      Marker: ({ position, icon, interactive }) => (
        <div data-label={icon.html} data-position={position.join(',')} data-interactive={String(interactive)} />
      ),
    };
    global.L = { divIcon: options => options };
  });

  beforeEach(() => {
    useMobilityPlatformContext.mockReturnValue({ accessibilityZoneSelections: [group] });
  });

  it('draws a black casing under each ring on the contrast map', () => {
    const { container } = renderZones('accessible_map');

    const casings = container.querySelectorAll('[data-pane="accessibilityZoneCasings"] [data-polygon]');
    expect(casings).toHaveLength(2);
    casings.forEach(casing => {
      expect(casing.getAttribute('data-polygon')).toBe('rgba(0, 0, 0, 255)');
      // Clicks go to the ring above the casing.
      expect(casing.getAttribute('data-interactive')).toBe('false');
    });
    const rings = [...container.querySelectorAll('[data-polygon]')].filter(ring => !ring.closest('[data-pane]'));
    expect(rings.map(ring => ring.getAttribute('data-polygon'))).toEqual([
      'rgba(86, 180, 233, 255)',
      'rgba(240, 228, 66, 255)',
    ]);
    // No fill, so that the nested rings do not dim the map around the site.
    rings.forEach(ring => expect(ring.getAttribute('data-fill-opacity')).toBe('0'));
  });

  it('labels each ring with its travel time, on black on the contrast map', () => {
    const { container } = renderZones('accessible_map');

    const labels = [...container.querySelectorAll('[data-label]')];
    expect(labels).toHaveLength(2);
    expect(labels[0].getAttribute('data-label')).toContain('>10 min</span>');
    expect(labels[0].getAttribute('data-label')).toContain('color: rgba(86, 180, 233, 255)');
    expect(labels[0].getAttribute('data-label')).toContain('aria-hidden="true"');
    expect(labels[0].getAttribute('data-label')).toContain('background: rgb(0, 0, 0)');
    // The walking icon of the app as a mask in the color of the ring.
    expect(labels[0].getAttribute('data-label')).toContain("mask: url('test-file-stub')");
    expect(labels[0].getAttribute('data-label')).toContain('background-color: rgba(86, 180, 233, 255)');
    expect(labels[1].getAttribute('data-label')).toContain('>5 min</span>');
    // Labels are not clickable and not focusable, at the northern point of the walking areas.
    expect(labels[0].getAttribute('data-interactive')).toBe('false');
    expect(labels[0].getAttribute('data-position')).toBe('60.3,22.3');
  });

  it('opens the popup of each ring from a marker on its travel time label', () => {
    const { container } = renderZones('servicemap');

    const areaMarkers = [...container.querySelectorAll('[data-area-marker]')];
    expect(areaMarkers.map(marker => marker.getAttribute('data-area-marker'))).toEqual([
      'mobilityPlatform.marker.accessibilityZone: Kohmo, Kävely (4,6 km/h): 10 min',
      'mobilityPlatform.marker.accessibilityZone: Kohmo, Kävely (4,6 km/h): 5 min',
    ]);
    expect(areaMarkers[0].getAttribute('data-marker-position')).toBe('60.3,22.3');
  });

  it('shows the site markers also before the areas have been loaded', () => {
    const notLoaded = { ...group, areas: group.areas.map(item => ({ ...item, geometry_coords: undefined })) };
    useMobilityPlatformContext.mockReturnValue({ accessibilityZoneSelections: [notLoaded] });
    const { container } = renderZones('servicemap');

    expect(container.querySelector('[data-site-markers]')).not.toBeNull();
    expect(container.querySelector('[data-polygon]')).toBeNull();
  });

  it('keeps the same site markers when the areas have been loaded', () => {
    const notLoaded = { ...group, areas: group.areas.map(item => ({ ...item, geometry_coords: undefined })) };
    useMobilityPlatformContext.mockReturnValue({ accessibilityZoneSelections: [notLoaded] });
    const { container, rerender } = renderZones('servicemap');
    const markers = container.querySelector('[data-site-markers]');

    useMobilityPlatformContext.mockReturnValue({ accessibilityZoneSelections: [group] });
    rerender(<AccessibilityZones />);

    expect(container.querySelectorAll('[data-polygon]')).toHaveLength(2);
    // Not mounted again, which would close an open popup and lose the focus.
    expect(container.querySelector('[data-site-markers]')).toBe(markers);
  });

  it('has no casings, a color fill and labels on white on the normal map', () => {
    const { container } = renderZones('servicemap');

    expect(container.querySelector('[data-pane]')).toBeNull();
    const labels = [...container.querySelectorAll('[data-label]')];
    expect(labels).toHaveLength(2);
    expect(labels[0].getAttribute('data-label')).toContain('background: rgb(255, 255, 255)');
    // The dark colors of the normal map.
    expect(labels[0].getAttribute('data-label')).toContain('color: rgba(7, 44, 115, 255)');
    const rings = container.querySelectorAll('[data-polygon]');
    expect(rings).toHaveLength(2);
    rings.forEach(ring => expect(ring.getAttribute('data-fill-opacity')).toBe('0.08'));
  });
});
