import { getSiteCenter, isBusStopGroup } from './utils';

const isValidLocation = location => Number.isFinite(location?.lat)
  && Number.isFinite(location?.lon)
  && Math.abs(location.lat) <= 90
  && Math.abs(location.lon) <= 180;

/**
 * @param {Object} group
 * @returns {Array} [{ name, lat, lon, approximate }]
 */
const getSiteLocations = group => {
  const siteLocations = (group.siteLocations ?? []).filter(isValidLocation);
  if (siteLocations.length) {
    return siteLocations.map(location => ({
      ...location,
      approximate: false,
    }));
  }
  const center = getSiteCenter(group);
  return center ? [{ name: group.name, ...center, approximate: true }] : [];
};

const normalize = name => (name ?? '').trim().toLowerCase();

/**
 * @param {Object} location
 * @param {Object} group
 * @returns {string}
 */
const getMarkerName = (location, group) => (location.name && normalize(location.name).includes(normalize(group.name))
  ? location.name
  : group.name);

/**
 * @param {Array} selections selected accessibility zone groups
 * @returns {Array} [{ key, name, names, lat, lon, approximate, isBusStop, groups }],
 *   
 */
const getSiteMarkers = selections => {
  const markers = {};
  selections.forEach(group => {
    const isBusStop = isBusStopGroup(group);
    getSiteLocations(group).forEach(location => {
      const key = `${isBusStop ? 'busStop' : 'unit'}-${location.lat.toFixed(5)}-${location.lon.toFixed(5)}`;
      if (!markers[key]) {
        markers[key] = {
          key,
          name: getMarkerName(location, group),
          lat: location.lat,
          lon: location.lon,
          approximate: location.approximate,
          isBusStop,
          groups: [],
          names: [],
        };
      }
      // Locations of the same site can round to the same marker.
      if (!markers[key].groups.some(markerGroup => markerGroup.id === group.id)) {
        markers[key].groups.push(group);
        const name = getMarkerName(location, group);
        if (!markers[key].names.includes(name)) {
          markers[key].names.push(name);
        }
      }
    });
  });
  return Object.values(markers);
};

export { getSiteLocations, getSiteMarkers };
