/* eslint-disable max-len */
// Functions to make requests to the API
import config from '../../../../config';
import fetchAllPages, { fetchAllPagesOrThrow } from '../../../utils/fetchAllPages';

const apiUrl = config.mobilityPlatformAPI;
const isApiUrl = !apiUrl || apiUrl === 'undefined' ? null : apiUrl;

const railwaysApiUrl = config.railwaysAPI;
const isRailwaysApiUrl = !railwaysApiUrl || railwaysApiUrl === 'undefined' ? null : railwaysApiUrl;

const serviceMapApiUrlBase = config.serviceMapAPI.root;
const serviceMapApiUrlVersion = config.serviceMapAPI.version;
const serviceMapApiUrl = `${serviceMapApiUrlBase}${serviceMapApiUrlVersion}`;
const isServiceMapApiUrl = !serviceMapApiUrlBase || serviceMapApiUrlBase === 'undefined' ? null : serviceMapApiUrl;

const roadworksApiUrl = config.roadworksAPI;
const isRoadworksApiUrl = !roadworksApiUrl || roadworksApiUrl === 'undefined' ? null : roadworksApiUrl;

const portNetApiUrl = config.portnetAPI;
const isPortNetApiUrl = !portNetApiUrl || portNetApiUrl === 'undefined' ? null : portNetApiUrl;

/**
 * Returns query options as a search params for URLs
 * @param {Object} options
 * @param {*} options.key
 * @returns {string}
 */

const optionsToParams = options => {
  const defaultOptions = {
    page_size: 100,
    srid: 4326,
  };
  const params = new URLSearchParams();
  Object.entries({ ...defaultOptions, ...options }).forEach(([key, value]) => {
    params.set(key, value);
  });
  return params.toString();
};

const isValidLatLon = (lat, lon) => Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;

// Points are { lat, lon } objects or [a, b] number pairs, lines and polygons are (nested) non-empty arrays of points
const isValidCoords = coords => {
  if (!coords || typeof coords !== 'object') return false;
  if (!Array.isArray(coords)) return isValidLatLon(coords.lat, coords.lon);
  if (coords.length === 0) return false;
  if (typeof coords[0] === 'number') {
    return coords.length >= 2 && coords.every(value => Number.isFinite(value) && Math.abs(value) <= 180);
  }
  return coords.every(isValidCoords);
};

/**
 * Some mobile unit entries from the API can have missing/invalid geometry
 * (e.g. geometry_coords is an empty string, an empty array, contains non-finite values or lat/lon are missing), which
 * crashes Leaflet markers with "Invalid LatLng object". Filter those out.
 * @param {Array} results
 * @returns {Array}
 */
const filterValidGeometry = results => (results || []).filter(item => isValidCoords(item?.geometry_coords));

const mobileUnitsUrl = options => `${isApiUrl}/mobility_data/mobile_units?${optionsToParams(options)}`;

const fetchMobilityMapData = async (options, setData, signal) => {
  try {
    const results = await fetchAllPages(mobileUnitsUrl(options), signal);
    setData(filterValidGeometry(results));
  } catch (err) {
    console.warn(err.message);
  }
};

/**
 * Like fetchMobilityMapData, but returns the units with valid geometry and rejects when the fetch fails,
 * so that the caller can tell a failed fetch from an empty result.
 * @param {Object} options
 * @param {AbortSignal} signal
 * @returns {Promise<Array>}
 */
const fetchMobilityMapDataOrThrow = async (options, signal) => filterValidGeometry(
  await fetchAllPagesOrThrow(mobileUnitsUrl(options), signal),
);

/**
 * @param {Object} options
 * @param {AbortSignal} signal
 * @returns {Promise<Array>}
 */
const fetchMobilityDataWithoutGeometry = async (options, signal) => fetchAllPagesOrThrow(
  `${isApiUrl}/mobility_data/mobile_units?${optionsToParams(options)}`,
  signal,
);

/**
 * @param {Array} ids
 * @param {AbortSignal} signal
 * @returns {Promise<Array>} mobile units with geometry_coords in lat, lon order
 */
const fetchMobileUnitGeometries = async (ids, signal) => {
  const params = optionsToParams({ latlon: true });
  const results = await Promise.allSettled(ids.map(async id => {
    const response = await fetch(`${isApiUrl}/mobility_data/mobile_units/${id}/?${params}`, { signal });
    if (!response.ok) {
      throw new Error(`Fetching mobile unit ${id} failed with status ${response.status}`);
    }
    return response.json();
  }));
  const failed = results.filter(result => result.status === 'rejected');
  const aborted = failed.find(result => result.reason?.name === 'AbortError');
  if (aborted) {
    throw aborted.reason;
  }
  if (failed.length && failed.length === results.length) {
    throw failed[0].reason;
  }
  failed.forEach(result => console.warn(result.reason.message));
  return filterValidGeometry(results.filter(result => result.status === 'fulfilled').map(result => result.value));
};

const fetchCultureRouteNames = async (setData, signal) => {
  try {
    const results = await fetchAllPages(`${isApiUrl}/mobility_data/mobile_unit_groups/`, signal);
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchBicycleRouteNames = async (setData, signal) => {
  try {
    const results = await fetchAllPages(`${isApiUrl}/bicycle_network/bicycle_networks/`, signal);
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchBicycleRoutesGeometry = async (setData, signal) => {
  try {
    const results = await fetchAllPages(`${isApiUrl}/bicycle_network/bicycle_networkparts/?page_size=1000&latlon=true`, signal);
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchIotData = async (sourceName, setData, signal) => {
  try {
    const response = await fetch(`${isApiUrl}/iot?source_name=${sourceName}`, { signal });
    const jsonData = await response.json();
    setData(jsonData.results[0].data);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchStreetMaintenanceData = async (endpoint, setData) => {
  try {
    const results = await fetchAllPages(`${isApiUrl}/street_maintenance/${endpoint}`);
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchAreaGeometries = async (endpoint, setData, setError, signal) => {
  try {
    const response = await fetch(endpoint, { signal });
    const jsonData = await response.json();
    setData(jsonData.features);
  } catch (err) {
    setError(true);
    console.warn(err.message);
  }
};

const fetchParkingAreaStats = async (endpoint, setData, setError, signal) => {
  try {
    const results = await fetchAllPages(endpoint, signal);
    setData(results);
  } catch (err) {
    setError(true);
    console.warn(err.message);
  }
};

const fetchRailwaysData = async (endpoint, setData, signal) => {
  try {
    const response = await fetch(`${isRailwaysApiUrl}/${endpoint}`, { signal });
    const jsonData = await response.json();
    setData(jsonData);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchRoadworksData = async (options, setData, signal) => {
  const params = optionsToParams(options);
  try {
    const results = await fetchAllPages(`${isRoadworksApiUrl}/situation/?${params}`, signal);
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchPostCodeAreas = async (setData, signal) => {
  try {
    const results = await fetchAllPages(
      `${isServiceMapApiUrl}/administrative_division/?type=postcode_area&geometry=true&page_size=100`,
      signal,
    );
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchPortNetData = async (endpoint, setData, isPortCalls, signal) => {
  try {
    const response = await fetch(`${isPortNetApiUrl}/${endpoint}`, { signal });
    const jsonData = await response.json();
    setData(isPortCalls ? jsonData?.portCalls : jsonData?.portAreas?.features);
  } catch (err) {
    console.warn(err.message);
  }
};

const fetchUnitMaintenanceData = async (options, setData, signal) => {
  const params = optionsToParams(options);
  try {
    const results = await fetchAllPages(`${isApiUrl}/maintenance/unit_maintenance/?${params}`, signal);
    setData(results);
  } catch (err) {
    console.warn(err.message);
  }
};

export {
  fetchMobilityMapData,
  fetchMobilityDataWithoutGeometry,
  fetchMobilityMapDataOrThrow,
  fetchMobileUnitGeometries,
  fetchCultureRouteNames,
  fetchBicycleRouteNames,
  fetchBicycleRoutesGeometry,
  fetchIotData,
  fetchStreetMaintenanceData,
  fetchAreaGeometries,
  fetchParkingAreaStats,
  fetchRailwaysData,
  fetchRoadworksData,
  fetchPostCodeAreas,
  fetchPortNetData,
  fetchUnitMaintenanceData,
};
