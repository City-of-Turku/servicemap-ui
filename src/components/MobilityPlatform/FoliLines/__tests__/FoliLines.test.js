import React from 'react';
import { act, fireEvent } from '@testing-library/react';
import * as rL from 'react-leaflet';
import { MAP_CENTER } from '../../../../../jestMapUtils';
import { getRenderWithProviders } from '../../../../../jestUtils';
import { useMobilityPlatformContext } from '../../../../context/MobilityPlatformContext';
import FoliLines from '../FoliLines';

jest.mock('../../../../context/MobilityPlatformContext', () => ({
  useMobilityPlatformContext: jest.fn(),
}));
// jsdom has no layout, so the map is not fitted to the lines.
jest.mock('../../utils/utils', () => ({
  ...jest.requireActual('../../utils/utils'),
  fitPolygonsToBounds: jest.fn(),
}));

global.rL = rL;

const [lat, lng] = MAP_CENTER;

const createRoute = (id, shortName, longName, directionId) => ({
  id,
  geometry_coords: [[lat, lng], [lat + 0.01, lng + 0.01], [lat + 0.02, lng + 0.02]],
  extra: {
    route_short_name: shortName,
    route_long_name: longName,
    route_color: '#0bbbef',
    direction_id: directionId,
  },
});

const foliLines = [
  createRoute('1-0', '1', 'Lentoasema-Keskusta-Satama', 0),
  createRoute('1-1', '1', 'Lentoasema-Keskusta-Satama', 1),
  createRoute('10A-0', '10A', 'Varissuo-Lauste-Kupittaa-Mylly-Raisio-Perno', 0),
];

const renderLines = ({ selections = ['1', '10A'], mapType = 'servicemap' } = {}) => {
  useMobilityPlatformContext.mockReturnValue({
    showFoliLines: true,
    foliLineSelections: selections,
    foliLines,
  });
  const { container } = getRenderWithProviders({ settings: { mapType }, user: { locale: 'fi' } })(
    // The app uses preferCanvas, and jsdom has no SVG support for Leaflet's default renderer
    <rL.MapContainer center={MAP_CENTER} zoom={12} preferCanvas>
      <FoliLines />
    </rL.MapContainer>,
  );
  return { container, labels: [...container.querySelectorAll('.leaflet-marker-icon')] };
};

describe('<FoliLines />', () => {
  it('adds one named, focusable label for each selected line', () => {
    const { labels } = renderLines();

    expect(labels).toHaveLength(2);
    expect(labels[0]).toHaveAttribute('role', 'button');
    expect(labels[0]).toHaveAttribute('tabindex', '0');
    expect(labels[0]).toHaveAttribute('aria-label', 'Föli-runkolinja, Linja 1: Lentoasema-Keskusta-Satama');
    expect(labels[0]).toHaveTextContent('1');
    expect(labels[1]).toHaveAttribute(
      'aria-label',
      'Föli-runkolinja, Linja 10A: Varissuo-Lauste-Kupittaa-Mylly-Raisio-Perno',
    );
    expect(labels[1]).toHaveTextContent('10A');
  });

  it('opens the popup of the line with Enter', () => {
    const { container, labels } = renderLines();

    act(() => { fireEvent.keyDown(labels[1], { key: 'Enter' }); });

    expect(labels[1]).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelectorAll('.leaflet-popup')).toHaveLength(1);
    expect(container.querySelector('.leaflet-popup h3')).toHaveTextContent('Linja 10A');
  });

  it('adds labels only for the selected lines', () => {
    const { labels } = renderLines({ selections: ['10A'] });

    expect(labels).toHaveLength(1);
    expect(labels[0]).toHaveTextContent('10A');
  });

  it('shows the labels in black on white on the contrast map', () => {
    const { labels } = renderLines({ mapType: 'accessible_map' });

    const label = labels[0].querySelector('span');
    expect(label).toHaveAttribute('aria-hidden', 'true');
    expect(label.style.background).toBe('rgb(255, 255, 255)');
    expect(label.style.color).toBe('rgb(0, 0, 0)');
  });
});
