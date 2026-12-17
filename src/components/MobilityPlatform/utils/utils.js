import withPopupAboveIcon from '../../../utils/popupAnchor';

/**
 * Returns boolean based on if visibilityValue is truthy and data is not null or empty.
 * @param {boolean} visibilityValue
 * @param {array} data
 * @returns {*|boolean}
 */
const isDataValid = (visibilityValue, data) => visibilityValue && data && data.length > 0;

/**
 * Returns boolean based on if visibilityValue is truthy and obj is not null and contains entries.
 * @param {boolean} visibilityValue
 * @param {object} obj
 * @returns {*|boolean}
 */
const isObjValid = (visibilityValue, obj) => visibilityValue && obj && Object.entries(obj).length > 0;

const createIcon = (icon, isSmall) => withPopupAboveIcon({
  iconUrl: icon,
  iconSize: isSmall ? [35, 35] : [45, 45],
});

const whiteOptionsBase = (attrs = {}) => ({ color: 'rgba(255, 255, 255, 255)', ...attrs });
const blackOptionsBase = (attrs = {}) => ({ color: 'rgba(0, 0, 0, 255)', ...attrs });
const blueOptionsBase = (attrs = {}) => ({ color: 'rgba(7, 44, 115, 255)', ...attrs });
const redOptionsBase = (attrs = {}) => ({ color: 'rgba(251, 5, 21, 255)', ...attrs });
const grayOptionsBase = (attrs = {}) => ({ color: 'rgba(64, 64, 64, 255)', ...attrs });
const greenOptionsBase = (attrs = {}) => ({ color: 'rgba(15, 115, 6, 255)', ...attrs });

/**
 * Return arrays of coordinates that fit markers inside map bounds
 * @param {boolean} renderData
 * @param {Array} data
 * @param {object} map
 * @returns {*Array}
 */
const fitToMapBounds = (renderData, data, map) => {
  if (renderData) {
    const bounds = [];
    data.forEach(item => {
      bounds.push([item.geometry_coords.lat, item.geometry_coords.lon]);
    });
    map.fitBounds(bounds);
  }
};

/**
 * Return arrays of coordinates that fit polygons inside map bounds
 * @param {boolean} renderData
 * @param {Array} data
 * @param {object} map
 * @returns {*Array}
 */
const fitPolygonsToBounds = (renderData, data, map) => {
  if (renderData) {
    const bounds = [];
    data.forEach(item => {
      bounds.push(item.geometry_coords);
    });
    map.fitBounds(bounds);
  }
};

/** Set render boolean value based on embed status.
   * Embedder tool needs specific value to be in url to create embedded view with selected content.
   * Utilize default values when not in embedder tool and if in it, then check if url contains required value.
   * @param {boolean} paramValue
   * @param {boolean} embedded
   * @param {boolean} showData
   * @param {array} data
   * @param {function} isDataValid
   * @returns boolean value through function
   */
const setRender = (paramValue, embedded, showData, data, isDataValid) => {
  if (embedded) {
    return isDataValid(paramValue, data);
  }
  return isDataValid(showData, data);
};

/**
 * In embedder tool maptype is url parameter
 * useContrast selector always equals false in embedder tool
 * @param {boolean} embedded
 * @param {boolean} useContrast
 * @param {string} url
 * @returns boolean
 */
const checkMapType = (embedded, useContrast, url) => {
  if (embedded && !useContrast) {
    return url.searchParams.get('map') === 'accessible_map';
  }
  return useContrast;
};

const optionsToParams = options => {
  const params = new URLSearchParams();
  Object.entries({ ...options }).forEach(([key, value]) => {
    params.set(key, value);
  });
  return params.toString();
};

const getDistanceBetweenPoints = (lat1, lng1, lat2, lng2) => {
  const toRad = value => (value * Math.PI) / 100;

  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                    + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2))
                    * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

/**
 * Length of a line in kilometres.
 * @param {Array} coords [lat, lng] pairs of a line, or nested arrays of them for a multiline
 * @returns {number} length in km
 */
const getLineLengthKm = coords => {
  if (!coords?.length) return 0;
  if (Array.isArray(coords[0]?.[0])) {
    return coords.reduce((acc, line) => acc + getLineLengthKm(line), 0);
  }
  const toRad = value => (value * Math.PI) / 180;
  const R = 6371; // Earth radius in km
  return coords.slice(1).reduce((acc, [lat2, lng2], i) => {
    const [lat1, lng1] = coords[i];
    const a = Math.sin(toRad(lat2 - lat1) / 2) ** 2
      + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(toRad(lng2 - lng1) / 2) ** 2;
    return acc + 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }, 0);
};

const getNestingDepth = value => (Array.isArray(value) ? 1 + getNestingDepth(value[0]) : 0);

/**
 * The widest part of a horizontal line (constant lat) that is inside the polygon, by the even-odd rule.
 * @param {Array} rings [lat, lng] rings of a polygon, with its holes
 * @param {number} lat
 * @returns {?Object} { lat, lng, width } of the middle of the widest part, or null
 */
const getWidestInsideSpan = (rings, lat) => {
  // Each edge ends at a vertex and starts at the one before it, the first at the last vertex:
  // Leaflet closes a ring whether or not its first vertex is repeated at the end
  const crossings = rings.flatMap(ring => ring.flatMap(([lat2, lng2], i) => {
    const [lat1, lng1] = ring[(i + ring.length - 1) % ring.length];
    // Half-open, so that a line through a vertex crosses only one of its edges
    if ((lat1 <= lat) === (lat2 <= lat)) return [];
    return [lng1 + ((lat - lat1) / (lat2 - lat1)) * (lng2 - lng1)];
  })).sort((a, b) => a - b);
  let widest = null;
  for (let i = 0; i + 1 < crossings.length; i += 2) {
    const width = crossings[i + 1] - crossings[i];
    if (width > 0 && (!widest || width > widest.width)) {
      widest = { lat, lng: (crossings[i] + crossings[i + 1]) / 2, width };
    }
  }
  return widest;
};

/**
 * A point inside an area, also when the area is concave or has several parts:
 * the middle of the widest part of a few horizontal lines across the area that is inside it.
 * @param {Array} coords [lat, lng] coordinates of a polygon as given to Leaflet: a ring, rings or several polygons
 * @returns {?Array} [lat, lng], or null without coordinates
 */
const getPointInArea = coords => {
  const depth = getNestingDepth(coords);
  if (depth < 2) return null;
  const polygons = { 2: [[coords]], 3: [coords] }[depth] ?? coords;
  const lineFractions = [0.5, 0.3, 0.7, 0.1, 0.9];
  let best = null;
  polygons.forEach(rings => {
    const lats = rings.flat().map(point => point[0]);
    if (!lats.length) return;
    const minLat = Math.min(...lats);
    const maxLat = Math.max(...lats);
    lineFractions.forEach(fraction => {
      let lat = minLat + fraction * (maxLat - minLat);
      if (lats.includes(lat)) {
        const nextLat = lats.reduce((next, vertexLat) => (vertexLat > lat && vertexLat < next ? vertexLat : next), maxLat);
        lat += (nextLat - lat) / 2;
      }
      const span = getWidestInsideSpan(rings, lat);
      if (span && (!best || span.width > best.width)) best = span;
    });
  });
  return best ? [best.lat, best.lng] : null;
};

// Items have either name_fi or name for the Finnish name
const getLocalizedName = (item, getLocaleText) => getLocaleText({
  fi: item.name_fi ?? item.name,
  en: item.name_en,
  sv: item.name_sv,
});

export {
  isDataValid,
  isObjValid,
  createIcon,
  whiteOptionsBase,
  blackOptionsBase,
  blueOptionsBase,
  redOptionsBase,
  grayOptionsBase,
  greenOptionsBase,
  fitToMapBounds,
  fitPolygonsToBounds,
  setRender,
  checkMapType,
  optionsToParams,
  getDistanceBetweenPoints,
  getLineLengthKm,
  getPointInArea,
  getLocalizedName,
};
