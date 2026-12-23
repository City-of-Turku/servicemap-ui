import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { useSelector } from 'react-redux';
import { useMobilityPlatformContext } from '../../../../../context/MobilityPlatformContext';
import { useAccessibleMap } from '../../../../../redux/selectors/settings';
import { drawMarkerIcon } from '../../../../../views/MapView/utils/drawIcon';
import createTransitIcon from '../../../../../views/MapView/components/TransitStops/createTransitIcon';
import AccessibleMarker from '../../../../AccessibleMarker';
import { StyledPopupWrapper, StyledPopupInner } from '../../../styled/styled';
import { getSiteMarkers } from '../../utils/siteLocations';
import AccessibilityZoneSiteContent from '../AccessibilityZoneSiteContent';

// Vehicle type of bus stops in Digitransit
const busVehicleType = 3;

/**
 * Marker options used by PrintView: the name of the marker and all of its sites for the legend.
 * @param {Object} marker
 * @returns {Object} { customUnitData, printUnits }
 */
const getMarkerData = marker => ({
  customUnitData: { name: { fi: marker.name } },
  printUnits: marker.names.map((name, index) => ({ id: `${marker.key}-${index}`, name: { fi: name } })),
});

const AccessibilityZoneSiteMarkers = ({ classes }) => {
  const { accessibilityZoneSelections } = useMobilityPlatformContext();
  const useContrast = useSelector(useAccessibleMap);
  const { Popup } = global.rL;

  const busStopIcon = useMemo(() => {
    const icon = createTransitIcon(busVehicleType, classes);
    icon.options.className = `${icon.options.className} printableMarker`;
    return icon;
  }, [classes]);
  const unitIcon = useMemo(() => drawMarkerIcon(useContrast, classes.unitMarker), [useContrast, classes]);

  const markers = useMemo(() => getSiteMarkers(accessibilityZoneSelections), [accessibilityZoneSelections]);

  return markers.map(marker => {
    const markerData = getMarkerData(marker);
    return (
      <AccessibleMarker
        key={marker.key}
        // react-leaflet sets these options only when the marker is created, but the sites of the marker
        // change when a site at the same location is selected or deselected.
        ref={instance => {
          if (instance) {
            Object.assign(instance.options, markerData);
          }
        }}
        typeId={marker.isBusStop ? 'map.marker.busStop' : 'unit'}
        name={marker.name}
        icon={marker.isBusStop ? busStopIcon : unitIcon}
        position={[marker.lat, marker.lon]}
        customUnitData={markerData.customUnitData}
        printUnits={markerData.printUnits}
      >
        <StyledPopupWrapper>
          <Popup>
            <StyledPopupInner>
              <AccessibilityZoneSiteContent marker={marker} />
            </StyledPopupInner>
          </Popup>
        </StyledPopupWrapper>
      </AccessibleMarker>
    );
  });
};

AccessibilityZoneSiteMarkers.propTypes = {
  classes: PropTypes.objectOf(PropTypes.any).isRequired,
};

export default AccessibilityZoneSiteMarkers;
