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

// Gives the tests access to the map, the lines are drawn on a canvas and are not in the DOM.
// eslint-disable-next-line react/prop-types
const MapRef = ({ mapRef }) => {
  // eslint-disable-next-line no-param-reassign, react/prop-types
  mapRef.current = rL.useMap();
  return null;
};

// Returns the colored lines (not the white outlines) by route id, in drawing order.
const getLines = map => {
  const lines = [];
  map.eachLayer(layer => {
    if (layer instanceof global.L.Polyline && layer.options.color !== 'rgba(255, 255, 255, 255)') {
      lines.push(layer);
    }
  });
  return lines;
};

const renderLines = ({ selections = ['1', '10A'], mapType = 'servicemap', context = {} } = {}) => {
  const mapRef = { current: null };
  useMobilityPlatformContext.mockReturnValue({
    showFoliLines: true,
    foliLineSelections: selections,
    foliLines,
    ...context,
  });
  const { container } = getRenderWithProviders({ settings: { mapType }, user: { locale: 'fi' } })(
    // The app uses preferCanvas, and jsdom has no SVG support for Leaflet's default renderer
    <rL.MapContainer center={MAP_CENTER} zoom={12} preferCanvas>
      <FoliLines />
      <MapRef mapRef={mapRef} />
    </rL.MapContainer>,
  );
  return { container, map: mapRef.current, labels: [...container.querySelectorAll('.leaflet-marker-icon')] };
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

  it('highlights the line while its popup is open, and dims the other lines', () => {
    const broughtToFront = [];
    const { bringToFront } = global.L.Path.prototype;
    const spy = jest.spyOn(global.L.Path.prototype, 'bringToFront').mockImplementation(function bringLayerToFront() {
      broughtToFront.push(this);
      return bringToFront.call(this);
    });
    const { map, labels } = renderLines();

    act(() => { fireEvent.keyDown(labels[1], { key: 'Enter' }); });

    const lines = getLines(map);
    // Line 10A has one route and is highlighted, the two directions of line 1 are dimmed.
    const highlighted = lines.filter(layer => layer.options.opacity === 1);
    expect(highlighted).toHaveLength(1);
    expect(highlighted[0].options.weight).toBe(8);
    expect(lines.filter(layer => layer.options.opacity < 1 && layer.options.weight === 5)).toHaveLength(2);
    expect(broughtToFront[broughtToFront.length - 1]).toBe(highlighted[0]);
    expect(Number(labels[1].style.zIndex)).toBeGreaterThan(Number(labels[0].style.zIndex));

    act(() => { map.closePopup(); });

    expect(getLines(map).every(layer => layer.options.opacity === 1 && layer.options.weight === 5)).toBe(true);
    spy.mockRestore();
  });

  it('highlights both directions of the line when the popup of a route is opened', () => {
    const { map } = renderLines();
    const routeWithPopup = getLines(map).find(layer => layer.getPopup());

    act(() => { routeWithPopup.openPopup(); });

    const highlighted = getLines(map).filter(layer => layer.options.opacity === 1);
    // The popup of the first route found is of line 1, which has two directions.
    expect(highlighted).toHaveLength(2);
    expect(highlighted).toContain(routeWithPopup);
  });

  it('selects all lines once they are loaded, also when the settings view has been left', () => {
    const setFoliLineSelections = jest.fn();
    const setSelectAllFoliLinesOnLoad = jest.fn();
    renderLines({
      selections: [],
      context: { selectAllFoliLinesOnLoad: true, setFoliLineSelections, setSelectAllFoliLinesOnLoad },
    });

    expect(setFoliLineSelections).toHaveBeenCalledWith(['1', '10A']);
    expect(setSelectAllFoliLinesOnLoad).toHaveBeenCalledWith(false);
  });

  it('does not change the selections when selecting all lines is not pending', () => {
    const setFoliLineSelections = jest.fn();
    renderLines({ selections: ['10A'], context: { selectAllFoliLinesOnLoad: false, setFoliLineSelections } });

    expect(setFoliLineSelections).not.toHaveBeenCalled();
  });
});
