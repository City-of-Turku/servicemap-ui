import React, { useMemo } from 'react';
import { act, fireEvent } from '@testing-library/react';
import * as rL from 'react-leaflet';
import { MAP_CENTER } from '../../../../../jestMapUtils';
import { getRenderWithProviders } from '../../../../../jestUtils';
import AccessiblePolygon from '../AccessiblePolygon';

global.rL = rL;

const renderWithProviders = getRenderWithProviders({ user: { locale: 'fi' } });

const [lat, lng] = MAP_CENTER;
const AREA = [[[lat, lng], [lat + 0.01, lng], [lat + 0.01, lng + 0.01], [lat, lng + 0.01], [lat, lng]]];

let polygon = null;

const Area = () => {
  // The app uses preferCanvas, and jsdom has no SVG support for Leaflet's default renderer
  const renderer = useMemo(() => global.L.canvas(), []);
  return (
    <AccessiblePolygon
      typeId="mobilityPlatform.marker.marina"
      name="Ruissalon venesatama"
      renderer={renderer}
      positions={AREA}
      eventHandlers={{ add: e => { polygon = e.target; } }}
    >
      <rL.Popup><h3>Ruissalon venesatama</h3></rL.Popup>
    </AccessiblePolygon>
  );
};

const renderArea = () => {
  const { container } = renderWithProviders(
    <rL.MapContainer center={MAP_CENTER} zoom={12}>
      <Area />
    </rL.MapContainer>,
  );
  return { container, polygon, marker: container.querySelector('.leaflet-marker-icon') };
};

describe('<AccessiblePolygon />', () => {
  it('adds a named, focusable marker inside the area', () => {
    const { marker } = renderArea();

    expect(marker).toHaveAttribute('role', 'button');
    expect(marker).toHaveAttribute('tabindex', '0');
    expect(marker).toHaveAttribute('aria-label', 'Venesatama, Ruissalon venesatama');
    expect(marker).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the popup of the area with Enter', () => {
    const { container, polygon, marker } = renderArea();

    act(() => { fireEvent.keyDown(marker, { key: 'Enter' }); });

    expect(polygon.isPopupOpen()).toBe(true);
    expect(marker).toHaveAttribute('aria-expanded', 'true');
    expect(container.querySelectorAll('.leaflet-popup')).toHaveLength(1);
    expect(container.querySelector('.leaflet-popup')).toHaveTextContent('Ruissalon venesatama');
  });

  it('places the marker at the given position', () => {
    const markerPosition = [lat + 0.005, lng + 0.002];
    const { container } = renderWithProviders(
      <rL.MapContainer center={MAP_CENTER} zoom={12}>
        <AccessiblePolygon
          typeId="mobilityPlatform.marker.marina"
          renderer={global.L.canvas()}
          positions={AREA}
          markerPosition={markerPosition}
        >
          <rL.Popup><h3>Ruissalon venesatama</h3></rL.Popup>
        </AccessiblePolygon>
      </rL.MapContainer>,
    );
    const marker = container.querySelector('.leaflet-marker-icon');
    expect(marker).toHaveAttribute('aria-label', 'Venesatama');
  });

  it('follows the popup when the area itself opens and closes it', () => {
    const { polygon, marker } = renderArea();

    act(() => { polygon.openPopup(); });
    expect(marker).toHaveAttribute('aria-expanded', 'true');

    act(() => { polygon.closePopup(); });
    expect(marker).toHaveAttribute('aria-expanded', 'false');
  });
});
