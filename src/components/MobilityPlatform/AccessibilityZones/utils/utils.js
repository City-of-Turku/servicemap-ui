const accessibilityZoneCategories = [
  {
    key: 'busStops',
    typeNames: [
      'BusStopAccessibilityAreaWalking',
      'BusStopAccessibilityAreaCycling',
    ],
    msgId: 'mobilityPlatform.menu.show.accessibilityZones.busStops',
    searchMsgId: 'mobilityPlatform.menu.accessibilityZones.search.busStops',
  },
  {
    key: 'schools',
    typeNames: ['SchoolAndKindergartenAccessibilityArea'],
    msgId: 'mobilityPlatform.menu.show.accessibilityZones.schools',
    searchMsgId: 'mobilityPlatform.menu.accessibilityZones.search.schools',
  },
];

const transportKeywords = {
  walking: 'kävely',
  cycling: 'pyöräily',
};

const ringColors = [
  'rgba(15, 115, 6, 255)', // green
  'rgba(7, 44, 115, 255)', // blue
  'rgba(163, 79, 0, 255)', // brown
  'rgba(180, 20, 30, 255)', // red
  'rgba(110, 40, 140, 255)', // purple
  'rgba(64, 64, 64, 255)', // gray
];

// Bright colors for the dark contrast map, based on the colorblind safe Okabe-Ito palette.
// White is the last one, as the map itself is drawn in white.
const contrastRingColors = [
  'rgba(240, 228, 66, 255)', // yellow
  'rgba(86, 180, 233, 255)', // sky blue
  'rgba(230, 159, 0, 255)', // orange
  'rgba(204, 121, 167, 255)', // pink
  'rgba(0, 158, 115, 255)', // bluish green
  'rgba(255, 255, 255, 255)', // white
];

const walkingDashArray = '12 6 3';

/**
 * @param {number} ringIndex index of the ring from the smallest (0) to the largest
 * @param {string} transport
 * @param {boolean} useContrast
 * @returns {Object} color, weight and dashArray of the line
 */
const getAccessibilityZoneLineStyle = (ringIndex, transport, useContrast) => {
  const dashArray = transport === 'walking' ? walkingDashArray : null;
  if (useContrast) {
    return {
      color:
        contrastRingColors[ringIndex] ??
        contrastRingColors[contrastRingColors.length - 1],
      weight: 4,
      dashArray,
    };
  }
  return {
    color: ringColors[ringIndex] ?? 'rgba(0, 0, 0, 255)',
    weight: 3,
    dashArray,
  };
};

/**
 * Check if accessibility area is of given transport type.
 * @param {Object} item
 * @param {string} transport
 * @returns {boolean}
 */
const isTransportType = (item, transport) =>
  !!item?.extra?.kulkumuoto
    ?.toLowerCase()
    .includes(transportKeywords[transport]);

const transportModes = Object.keys(transportKeywords);

/**
 * @param {Object} item
 * @returns {string|null} 'walking', 'cycling' or null
 */
const getAreaTransport = (item) =>
  transportModes.find((transport) => isTransportType(item, transport)) ?? null;

/**
 * @param {Object} item accessibility area
 * @returns {string|null}
 */
const getAreaSpeed = (item) => {
  const match = item?.extra?.kulkumuoto?.match(/(\d+(?:[,.]\d+)?)\s*km\/h/i);
  return match ? `${match[1]} km/h` : null;
};

const defaultSpeeds = {
  walking: 4,
  cycling: 10,
};

/**
 * @param {Object} item accessibility area
 * @returns {number}
 */
const getAreaReach = (item) => {
  const speed = getAreaSpeed(item);
  const speedValue = speed
    ? parseFloat(speed.replace(',', '.'))
    : defaultSpeeds[getAreaTransport(item)];
  return (item.extra?.minuutit ?? 0) * (speedValue ?? 0);
};

/**
 * @param {Object} intl
 * @param {string} transport 'walking' or 'cycling'
 * @param {string|null} speed
 * @returns {string}
 */
const formatTransport = (intl, transport, speed) => {
  const name = intl.formatMessage({
    id: `mobilityPlatform.content.accessibilityZones.${transport}`,
  });
  return speed ? `${name} (${speed})` : name;
};

/**
 * @param {Array} areas
 * @returns {Array} [{ transport, minutes, speed }], minutes sorted from the smallest
 */
const getMinutes = (areas) =>
  [...new Set(areas.map((area) => area.extra.minuutit))].sort((a, b) => a - b);

const getTransportModes = (areas) =>
  transportModes
    .map((transport) => {
      const modeAreas = areas.filter(
        (area) => getAreaTransport(area) === transport,
      );
      return {
        transport,
        minutes: getMinutes(modeAreas),
        speed: modeAreas.map(getAreaSpeed).find(Boolean) ?? null,
      };
    })
    .filter((mode) => mode.minutes.length);

/**
 * @param {Array} data
 * @param {Object} category
 * @returns {Array} groups sorted by name
 */
const groupAccessibilityZones = (data, category) => {
  if (!data?.length) {
    return [];
  }
  const groups = data.reduce((acc, item) => {
    if (
      !getAreaTransport(item) ||
      !Number.isFinite(item.extra?.minuutit) ||
      !item.name_fi
    ) {
      return acc;
    }
    const siteId = item.extra?.site_id ?? item.name_fi;
    const id = `${category.key}-${siteId}`;
    if (!acc[id]) {
      acc[id] = {
        id,
        name: siteId,
        category: category.key,
        siteLocations: Array.isArray(item.extra?.site_locations)
          ? item.extra.site_locations
          : [],
        areas: [],
      };
    }
    acc[id].areas.push(item);
    return acc;
  }, {});

  const legendMinutes = getMinutes(
    Object.values(groups).flatMap((group) => group.areas),
  );

  return Object.values(groups)
    .map((group) => ({
      ...group,
      areas: group.areas
        .slice()
        .sort((a, b) => getAreaReach(b) - getAreaReach(a)),
      modes: getTransportModes(group.areas),
      legendMinutes,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, 'fi'));
};

/**
 * @param {Object} group
 * @returns {boolean}
 */
const hasGeometry = (group) =>
  group.areas.length > 0 && group.areas.every((area) => area.geometry_coords);

/**
 * @param {Object} group
 * @returns {boolean}
 */
const isGeometryLoaded = (group) =>
  !!group.geometryError || group.areas.every((area) => area.geometry_coords);

// Coordinates are nested arrays of [lat, lon] pairs (polygon or multipolygon).
const getPoints = (coords) => {
  if (!Array.isArray(coords)) {
    return [];
  }
  if (typeof coords[0] === 'number') {
    return [coords];
  }
  return coords.flatMap(getPoints);
};

/**
 * @param {Object} item accessibility area with geometry
 * @returns {Array|null} [lat, lon]
 */
const getAreaLabelPosition = (item) => {
  const points = getPoints(item?.geometry_coords);
  if (!points.length) {
    return null;
  }
  const isWalking = getAreaTransport(item) === 'walking';
  return points.reduce((best, point) => {
    if (isWalking ? point[0] > best[0] : point[0] < best[0]) {
      return point;
    }
    return best;
  });
};

/**
 * @param {Object} group
 * @param {Object} item accessibility area
 * @param {boolean} useContrast
 * @returns {Object} color, weight and dashArray of the line
 */
const getAreaLineStyle = (group, item, useContrast) =>
  getAccessibilityZoneLineStyle(
    group.legendMinutes.indexOf(item.extra?.minuutit),
    getAreaTransport(item),
    useContrast,
  );

/**
 * @param {Array} groups groups of the category
 * @returns {Object} { minutes, modes: [{ transport, speed }] }
 */
const getCategoryLegend = (groups) => ({
  minutes: groups[0]?.legendMinutes ?? [],
  modes: transportModes
    .map((transport) =>
      groups
        .flatMap((group) => group.modes)
        .filter((mode) => mode.transport === transport),
    )
    .filter((modes) => modes.length)
    .map((modes) => {
      const speeds = new Set(modes.map((mode) => mode.speed));
      return {
        transport: modes[0].transport,
        speed: speeds.size === 1 ? [...speeds][0] : null,
      };
    }),
});

/**
 * Bounds of the smallest area of a group. The site (bus stop, school or kindergarten) is inside it.
 * @param {Object} group
 * @returns {Object|null} minLat, minLon, maxLat and maxLon
 */
const getSiteBounds = (group) => {
  const smallestArea = group?.areas?.[group.areas.length - 1];
  const points = getPoints(smallestArea?.geometry_coords);
  if (!points.length) {
    return null;
  }
  const lats = points.map((point) => point[0]);
  const lons = points.map((point) => point[1]);
  return {
    minLat: Math.min(...lats),
    minLon: Math.min(...lons),
    maxLat: Math.max(...lats),
    maxLon: Math.max(...lons),
  };
};

/**
 * Approximate location of the site: center of the smallest area.
 * Used when the backend has not found the location of the site.
 * @param {Object} group
 * @returns {Object|null} lat and lon
 */
const getSiteCenter = (group) => {
  const bounds = getSiteBounds(group);
  if (!bounds) {
    return null;
  }
  return {
    lat: (bounds.minLat + bounds.maxLat) / 2,
    lon: (bounds.minLon + bounds.maxLon) / 2,
  };
};

const isBusStopGroup = (group) => group?.category?.startsWith('busStops');

export {
  accessibilityZoneCategories,
  getSiteBounds,
  getSiteCenter,
  isBusStopGroup,
  getAreaTransport,
  getAreaSpeed,
  getAreaLineStyle,
  getAreaLabelPosition,
  getCategoryLegend,
  getAccessibilityZoneLineStyle,
  transportKeywords,
  isTransportType,
  groupAccessibilityZones,
  getTransportModes,
  formatTransport,
  hasGeometry,
  isGeometryLoaded,
  walkingDashArray,
};
