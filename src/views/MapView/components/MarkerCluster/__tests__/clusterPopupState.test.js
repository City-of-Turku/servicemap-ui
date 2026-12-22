import { act, fireEvent } from '@testing-library/react';
import L from 'leaflet';
import { MAP_CENTER, renderMap } from '../../../../../../jestMapUtils';
import { createAccessibleDivIcon, createMarkerClusterLayer } from '../clusterUtils';

require('leaflet.markercluster');

// jsdom has no layout: give the map a size and zoom range so markercluster shows the clusters
const prepareMap = (map) => {
  jest.spyOn(map, 'getSize').mockReturnValue(L.point(400, 400));
  map.setMaxZoom(18);
};

const createClusterIcon = (cluster) => {
  cluster.options.keyboard = true;
  return createAccessibleDivIcon({ ariaLabel: `${cluster.getChildCount()} units`, html: '' });
};

const openUnitList = ({ layer }) => {
  layer.bindPopup('<ul><li role="link" tabindex="0">Kirjasto</li></ul>').openPopup();
};

const addClusterLayer = (map, { listVisible = true } = {}) => {
  const showListOfUnits = jest.fn(() => listVisible);
  const clusterLayer = createMarkerClusterLayer(
    createClusterIcon,
    openUnitList,
    null,
    null,
    showListOfUnits,
  );
  clusterLayer.addLayers([L.marker(MAP_CENTER), L.marker(MAP_CENTER)]);
  prepareMap(map);
  act(() => { map.addLayer(clusterLayer); });
  const getCluster = () => {
    let found = null;
    map.eachLayer((layer) => {
      if (layer instanceof L.MarkerCluster) found = layer;
    });
    return found;
  };
  return { clusterLayer, showListOfUnits, getCluster };
};

describe('cluster popup state', () => {
  it('marks a cluster that opens the list of units as a collapsed button', () => {
    const { map } = renderMap();
    const { getCluster } = addClusterLayer(map);

    const element = getCluster().getElement();
    expect(element).toHaveAttribute('role', 'button');
    expect(element).toHaveAttribute('aria-expanded', 'false');
    expect(element).not.toHaveAttribute('aria-controls');
  });

  it('follows the list popup opening, closing and reopening', () => {
    const { map } = renderMap();
    const { getCluster } = addClusterLayer(map);
    const cluster = getCluster();

    fireEvent.keyDown(cluster.getElement(), { key: 'Enter' });
    expect(cluster.getElement()).toHaveAttribute('aria-expanded', 'true');
    const popupId = cluster.getPopup().getElement().id;
    expect(popupId).toBeTruthy();
    expect(cluster.getElement()).toHaveAttribute('aria-controls', popupId);

    act(() => { cluster.closePopup(); });
    expect(cluster.getElement()).toHaveAttribute('aria-expanded', 'false');
    expect(cluster.getElement()).not.toHaveAttribute('aria-controls');

    act(() => { cluster.openPopup(); });
    expect(cluster.getElement()).toHaveAttribute('aria-controls', popupId);
  });

  it('keeps the state when the cluster icon is refreshed', () => {
    const { map } = renderMap();
    const { clusterLayer, getCluster } = addClusterLayer(map);
    act(() => { openUnitList({ layer: getCluster() }); });

    act(() => { clusterLayer.refreshClusters(); });

    expect(getCluster().getElement()).toHaveAttribute('aria-expanded', 'true');
    expect(getCluster().getElement())
      .toHaveAttribute('aria-controls', getCluster().getPopup().getElement().id);
  });

  it('leaves clusters that zoom in instead of listing units without popup state', () => {
    const { map } = renderMap();
    const { getCluster } = addClusterLayer(map, { listVisible: false });
    const cluster = getCluster();

    act(() => { cluster.bindPopup('<p aria-hidden="true">2 units</p>').openPopup(); });

    expect(cluster.getElement()).not.toHaveAttribute('aria-expanded');
    expect(cluster.getElement()).not.toHaveAttribute('aria-controls');
  });

  it('updates visible clusters when the zoom level changes whether the list is shown', () => {
    const { map } = renderMap();
    const { getCluster, showListOfUnits } = addClusterLayer(map);

    showListOfUnits.mockReturnValue(false);
    act(() => { map.fire('zoomend'); });
    expect(getCluster().getElement()).not.toHaveAttribute('aria-expanded');

    showListOfUnits.mockReturnValue(true);
    act(() => { map.fire('zoomend'); });
    expect(getCluster().getElement()).toHaveAttribute('aria-expanded', 'false');
  });

  it('leaves non-focusable clusters without popup state', () => {
    const { map } = renderMap();
    const clusterLayer = createMarkerClusterLayer(
      (cluster) => {
        cluster.options.keyboard = false;
        return createAccessibleDivIcon({ html: '' });
      },
      openUnitList,
      null,
      null,
      () => true,
    );
    clusterLayer.addLayers([L.marker(MAP_CENTER), L.marker(MAP_CENTER)]);
    prepareMap(map);
    act(() => { map.addLayer(clusterLayer); });

    map.eachLayer((layer) => {
      if (layer instanceof L.MarkerCluster) {
        expect(layer.getElement()).not.toHaveAttribute('aria-expanded');
      }
    });
  });
});
