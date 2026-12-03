import { useEffect, useRef } from 'react';
import { useMobilityPlatformContext } from '../../../../context/MobilityPlatformContext';
import { fetchMobileUnitGeometries } from '../../mobilityPlatformRequests/mobilityPlatformRequests';
import { getTransportModes, isGeometryLoaded } from '../utils/utils';

const useAccessibilityZoneGeometries = () => {
  const { accessibilityZoneSelections, setAccessibilityZoneSelections } = useMobilityPlatformContext();
  const pendingIdsRef = useRef(new Set());
  const controllerRef = useRef(new AbortController());

  useEffect(() => () => controllerRef.current.abort(), []);

  useEffect(() => {
    accessibilityZoneSelections
      .filter(group => !isGeometryLoaded(group) && !pendingIdsRef.current.has(group.id))
      .forEach(async group => {
        pendingIdsRef.current.add(group.id);
        try {
          const units = await fetchMobileUnitGeometries(
            group.areas.map(area => area.id),
            controllerRef.current.signal,
          );
          const coordsById = Object.fromEntries(units.map(unit => [unit.id, unit.geometry_coords]));
          setAccessibilityZoneSelections(prevState => prevState.map(item => {
            if (item.id !== group.id) {
              return item;
            }
            const areas = item.areas
              .filter(area => coordsById[area.id])
              .map(area => ({ ...area, geometry_coords: coordsById[area.id] }));
            // Some areas could not be loaded or had no valid geometry, the list tells about it.
            const missingAreas = areas.length < item.areas.length;
            return {
              ...item, areas, modes: getTransportModes(areas), missingAreas,
            };
          }));
        } catch (err) {
          console.warn(err.message);
          if (err.name !== 'AbortError') {
            setAccessibilityZoneSelections(prevState => prevState.map(item => (item.id === group.id
              ? { ...item, geometryError: true }
              : item)));
          }
        } finally {
          pendingIdsRef.current.delete(group.id);
        }
      });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accessibilityZoneSelections]);
};

export default useAccessibilityZoneGeometries;
