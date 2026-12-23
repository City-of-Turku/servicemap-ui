import React, { useEffect, useMemo, useRef } from 'react';
import { PropTypes } from 'prop-types';
import useMarkerLabel from '../../AccessibleMarker/useMarkerLabel';
import { bindMarkerPopupState } from '../../AccessibleMarker/useMarkerPopupState';
import bindMarkerKeyboardActivation from '../../AccessibleMarker/markerKeyboardActivation';
import { getPopupSource } from '../../../utils/mapPopup';
import { getPointInArea } from '../utils/utils';

const AREA_POPUP_EVENTS = 'popupopen popupclose';

let areaMarkerIcon = null;
const getAreaMarkerIcon = () => {
  if (!areaMarkerIcon) {
    areaMarkerIcon = global.L.divIcon({ className: 'area-popup-marker', iconSize: [24, 24], html: '' });
  }
  return areaMarkerIcon;
};


const coordinatePropType = (...args) => PropTypes.oneOfType([
  PropTypes.number, PropTypes.arrayOf(coordinatePropType),
])(...args);

const AreaPopupMarker = ({
  areaRef, typeId, name, position,
}) => {
  const { Marker } = global.rL;
  const icon = getAreaMarkerIcon();
  const { markerRef, label } = useMarkerLabel(typeId, name, icon);

  useEffect(() => {
    const marker = markerRef.current;
    const area = areaRef.current;
    const popup = area?.getPopup();
    if (!marker || !popup) {
      return undefined;
    }
   
    marker.bindPopup(popup);
    const unbindPopupState = bindMarkerPopupState(marker);
    const unbindKeyboard = bindMarkerKeyboardActivation(marker);
    const forwardAreaEvent = e => marker.fire(e.type, { popup: e.popup });
    area.on(AREA_POPUP_EVENTS, forwardAreaEvent);

    return () => {
      area.off(AREA_POPUP_EVENTS, forwardAreaEvent);
      unbindKeyboard();
      unbindPopupState();
      if (popup.isOpen() && getPopupSource(popup) === marker) {
        popup.close();
      }
      marker.unbindPopup();
    };
  }, [markerRef, areaRef]);

  return <Marker ref={markerRef} icon={icon} position={position} alt={label} />;
};

AreaPopupMarker.propTypes = {
  areaRef: PropTypes.shape({ current: PropTypes.instanceOf(Object) }).isRequired,
  typeId: PropTypes.string.isRequired,
  name: PropTypes.oneOfType([PropTypes.string, PropTypes.objectOf(PropTypes.string)]),
  position: PropTypes.arrayOf(PropTypes.number).isRequired,
};

AreaPopupMarker.defaultProps = {
  name: null,
};

/**
 * react-leaflet Polygon whose popup can also be opened with the keyboard and screen readers.
 * The area is drawn into the map canvas, where it can only be clicked with a mouse, so a focusable marker,
 * invisible until focused, is added at a point inside the area. It is named with typeId and name,
 * e.g. "Venesatama, Ruissalon venesatama", and opens the same popup as clicking the area.
 * Other props are passed to Polygon as is. The children should include the Popup.
 */
const AccessiblePolygon = ({
  typeId, name, markerPosition, positions, children, ...polygonProps
}) => {
  const { Polygon } = global.rL;
  const areaRef = useRef(null);
  const position = useMemo(() => markerPosition ?? getPointInArea(positions), [markerPosition, positions]);

  return (
    // eslint-disable-next-line react/jsx-props-no-spreading
    <Polygon ref={areaRef} positions={positions} {...polygonProps}>
      {children}
      {position ? <AreaPopupMarker areaRef={areaRef} typeId={typeId} name={name} position={position} /> : null}
    </Polygon>
  );
};

AccessiblePolygon.propTypes = {
  typeId: PropTypes.string.isRequired,
  name: PropTypes.oneOfType([PropTypes.string, PropTypes.objectOf(PropTypes.string)]),
  markerPosition: PropTypes.arrayOf(PropTypes.number),
  positions: PropTypes.arrayOf(coordinatePropType).isRequired,
  children: PropTypes.node,
};

AccessiblePolygon.defaultProps = {
  name: null,
  markerPosition: null,
  children: null,
};

export default AccessiblePolygon;
