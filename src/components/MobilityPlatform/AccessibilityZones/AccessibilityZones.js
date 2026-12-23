/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { useIntl } from 'react-intl';
import { useMap } from 'react-leaflet';
import walkIcon from 'servicemap-ui-turku/assets/icons/icons-icon_walk.svg';
import bicycleIcon from 'servicemap-ui-turku/assets/icons/icons-icon_bicycle.svg';
import { useMobilityPlatformContext } from '../../../context/MobilityPlatformContext';
import { useAccessibleMap } from '../../../redux/selectors/settings';
import { fitPolygonsToBounds } from '../utils/utils';
import {
  formatTransport, getAreaLabelPosition, getAreaLineStyle, getAreaSpeed, getAreaTransport, hasGeometry,
} from './utils/utils';
import { StyledPopupWrapper, StyledPopupInner } from '../styled/styled';
import AccessibilityZoneAreaContent from './components/AccessibilityZoneAreaContent';
import AccessibilityZoneSiteMarkers from './components/AccessibilityZoneSiteMarkers';
import AccessiblePolygon from '../AccessiblePolygon';
import useAccessibilityZoneGeometries from './hooks/useAccessibilityZoneGeometries';

const getLoadedGroups = selections => selections.filter(hasGeometry);

// Just below the overlay pane (400) of the zones.
const casingPaneZIndex = 399;

// Walking and cycling icons of the menu.
const transportIcons = {
  walking: walkIcon,
  cycling: bicycleIcon,
};

// Travel time label in the color of its ring, on black on the contrast map and on white on the normal map.
// The icon is a mask, so it takes the ring color. The label keeps its colors in forced colors mode, like the map.
const createLabelIcon = (color, text, transport, useContrast) => {
  const icon = transportIcons[transport]
    ? `<span style="display: inline-block; width: 14px; height: 14px; margin-right: 3px; vertical-align: -3px;
      background-color: ${color}; mask: url('${transportIcons[transport]}') center / contain no-repeat;"></span>`
    : '';
  return global.L.divIcon({
    className: 'accessibility-zone-label',
    iconSize: [0, 0],
    html: `<span aria-hidden="true" style="position: absolute; transform: translate(-50%, -50%);
      white-space: nowrap; padding: 0 4px; border: 2px solid ${color}; border-radius: 4px;
      background: ${useContrast ? 'rgb(0, 0, 0)' : 'rgb(255, 255, 255)'}; color: ${color};
      font: bold 12px/1.4 sans-serif; forced-color-adjust: none;">${icon}${text}</span>`,
  });
};

const AccessibilityZones = () => {
  const { accessibilityZoneSelections } = useMobilityPlatformContext();
  const useContrast = useSelector(useAccessibleMap);

  const intl = useIntl();
  const map = useMap();
  const {
    Marker, Pane, Polygon, Popup,
  } = global.rL;

  useAccessibilityZoneGeometries();

  const loadedGroups = getLoadedGroups(accessibilityZoneSelections);

  // Ids of the groups the map has been fitted to. The map is fitted to a group when its geometries
  // have been fetched, not when it is selected.
  const fittedIdsRef = useRef(loadedGroups.map(group => group.id));
  // Label icons, cached so that Leaflet does not recreate the labels on every render.
  const labelIconsRef = useRef(new Map());

  useEffect(() => {
    const fittedIds = fittedIdsRef.current;
    const addedAreas = loadedGroups
      .filter(group => !fittedIds.includes(group.id))
      .flatMap(group => group.areas);
    fitPolygonsToBounds(addedAreas.length > 0, addedAreas, map);
    fittedIdsRef.current = loadedGroups.map(group => group.id);
  }, [accessibilityZoneSelections]);

  // Nested fills would dim the contrast map, so it has a transparent fill, which keeps the areas clickable.
  const getPathOptions = (group, item) => ({
    ...getAreaLineStyle(group, item, useContrast),
    fillOpacity: useContrast ? 0 : 0.08,
  });

  // Black casings keep the rings visible over the white lines of the contrast map, in a pane below the rings.
  const getCasingOptions = (group, item) => ({
    color: 'rgba(0, 0, 0, 255)',
    weight: getAreaLineStyle(group, item, useContrast).weight + 4,
    fill: false,
    interactive: false,
  });

  const renderCasings = () => (
    <Pane name="accessibilityZoneCasings" style={{ zIndex: casingPaneZIndex }}>
      {loadedGroups.map(group => group.areas.map(item => (
        <Polygon
          key={`${group.id}-${item.id}-casing`}
          pathOptions={getCasingOptions(group, item)}
          positions={item.geometry_coords}
        />
      )))}
    </Pane>
  );

  // Travel time labels tell the rings apart without colors. Hidden from screen readers, the popups have the times.
  const getLabelIcon = (group, item) => {
    const { color } = getAreaLineStyle(group, item, useContrast);
    const text = intl.formatMessage(
      { id: 'mobilityPlatform.menu.accessibilityZones.minutes' },
      { value: item.extra?.minuutit },
    );
    const transport = getAreaTransport(item);
    const key = `${color}-${text}-${transport}-${useContrast}`;
    if (!labelIconsRef.current.has(key)) {
      labelIconsRef.current.set(key, createLabelIcon(color, text, transport, useContrast));
    }
    return labelIconsRef.current.get(key);
  };

  const getAreaName = (group, item) => {
    const transport = getAreaTransport(item);
    const travelTime = transport
      ? intl.formatMessage(
        { id: 'mobilityPlatform.content.accessibilityZones.travelTimes' },
        { transport: formatTransport(intl, transport, getAreaSpeed(item)), value: item.extra?.minuutit },
      )
      : intl.formatMessage({ id: 'mobilityPlatform.menu.accessibilityZones.minutes' }, { value: item.extra?.minuutit });
    return `${group.name}, ${travelTime}`;
  };

  const renderLabels = () => loadedGroups.map(group => group.areas.map(item => {
    const position = getAreaLabelPosition(item);
    return position ? (
      <Marker
        key={`${group.id}-${item.id}-label`}
        position={position}
        icon={getLabelIcon(group, item)}
        interactive={false}
        keyboard={false}
      />
    ) : null;
  }));

  return (
    <>
      {useContrast ? renderCasings() : null}
      {loadedGroups.map(group => group.areas.map(item => (
        <AccessiblePolygon
          key={`${group.id}-${item.id}`}
          typeId="mobilityPlatform.marker.accessibilityZone"
          name={getAreaName(group, item)}
          markerPosition={getAreaLabelPosition(item)}
          pathOptions={getPathOptions(group, item)}
          positions={item.geometry_coords}
        >
          <StyledPopupWrapper>
            <Popup>
              <StyledPopupInner>
                <AccessibilityZoneAreaContent group={group} item={item} />
              </StyledPopupInner>
            </Popup>
          </StyledPopupWrapper>
        </AccessiblePolygon>
      )))}
      {renderLabels()}
      <AccessibilityZoneSiteMarkers />
    </>
  );
};

export default AccessibilityZones;
