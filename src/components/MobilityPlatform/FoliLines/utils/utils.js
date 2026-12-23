/**
 * Compare Föli line numbers so that the number part is compared numerically, e.g. 2 < 2Y < 10 < 10A.
 * @param {string} a
 * @param {string} b
 * @returns {number}
 */
const compareLineNumbers = (a, b) => {
  const numberDiff = parseInt(a, 10) - parseInt(b, 10);
  if (numberDiff !== 0 && !Number.isNaN(numberDiff)) {
    return numberDiff;
  }
  return a.localeCompare(b);
};

/**
 * Returns the first item of every line, the directions of a line are separate items in the route data.
 * @param {Array} data
 * @returns {Array}
 */
const getFirstRoutePerLine = data => {
  const lines = {};
  data.forEach(item => {
    const lineNumber = item.extra.route_short_name;
    if (!lines[lineNumber]) {
      lines[lineNumber] = item;
    }
  });
  return Object.values(lines);
};

/**
 * Returns the name of a line, e.g. "Linja 1: Lentoasema - Kauppatori", or "Linja 1" without a long name.
 * @param {Object} intl
 * @param {string} shortName
 * @param {string} [longName]
 * @returns {string}
 */
const formatLineName = (intl, shortName, longName) => {
  const line = intl.formatMessage({ id: 'mobilityPlatform.content.foliLines.line' }, { line: shortName });
  return longName ? `${line}: ${longName}` : line;
};

// Dash patterns used in the contrast map, so that the lines can be told apart without colors.
const contrastPatterns = [
  '2 8 8 8',
  '12 4',
  '2 10 10 10',
  '8 3 8',
  '10 2 10',
  '1 6',
  '14 4 14',
  '10 5',
  '7',
  '16 4 4 4',
  '11 3 11',
  '4 4',
  '20 4 2 4 2 4',
  '3 9',
  '18 6',
  '6 2 2 2',
];

/**
 * Returns the lines of the route data sorted by line number.
 * Every direction of a line is a separate item in the data, each line is returned once.
 * @param {Array} data
 * @returns {Array} objects with line number (shortName), name (longName), color and textColor
 */
const getFoliLineList = data => getFirstRoutePerLine(data)
  .map(({ extra }) => ({
    shortName: extra.route_short_name,
    longName: extra.route_long_name,
    color: extra.route_color,
    textColor: extra.route_text_color,
  }))
  .sort((a, b) => compareLineNumbers(a.shortName, b.shortName));

// Distance in degrees of latitude, longitudes are scaled to the same length. Accurate enough for comparing
// distances inside a city.
const getDistance = ([lat1, lon1], [lat2, lon2]) => {
  const lonScale = Math.cos((((lat1 + lat2) / 2) * Math.PI) / 180);
  return Math.hypot(lat2 - lat1, (lon2 - lon1) * lonScale);
};

/**
 * Returns the point at the given fraction of the length of the line.
 * @param {Array} coords [lat, lon] points of the line
 * @param {number} fraction between 0 and 1
 * @returns {Array} [lat, lon]
 */
const getPointAlongLine = (coords, fraction) => {
  const lengths = coords.slice(1).map((point, i) => getDistance(coords[i], point));
  let remaining = fraction * lengths.reduce((sum, length) => sum + length, 0);
  for (let i = 0; i < lengths.length; i += 1) {
    if (remaining <= lengths[i] && lengths[i] > 0) {
      const ratio = remaining / lengths[i];
      return [
        coords[i][0] + (coords[i + 1][0] - coords[i][0]) * ratio,
        coords[i][1] + (coords[i + 1][1] - coords[i][1]) * ratio,
      ];
    }
    remaining -= lengths[i];
  }
  return coords[coords.length - 1];
};

// Positions along a route that are tried for its label, from 10 % to 90 % of its length.
const labelFractions = Array.from({ length: 17 }, (_, i) => 0.1 + i * 0.05);

/**
 * Returns a label position for every line, so that the labels are not on top of each other where the lines
 * share streets. The lines are placed in line number order, each at the point of its route that is farthest
 * from the labels placed before it. All lines are placed, so a label stays put when other lines are selected.
 * @param {Array} data the routes, every direction of a line is a separate item
 * @returns {Object} [lat, lon] positions by line number
 */
const getLabelPositions = data => {
  const routes = {};
  getFirstRoutePerLine(data.filter(item => item.geometry_coords?.length > 1)).forEach(item => {
    routes[item.extra.route_short_name] = item.geometry_coords;
  });
  const positions = {};
  Object.keys(routes).sort(compareLineNumbers).forEach(lineNumber => {
    const placed = Object.values(positions);
    const candidates = labelFractions.map(fraction => getPointAlongLine(routes[lineNumber], fraction));
    const getClearance = point => Math.min(...placed.map(position => getDistance(point, position)));
    positions[lineNumber] = placed.length
      ? candidates.reduce((best, point) => (getClearance(point) > getClearance(best) ? point : best))
      : getPointAlongLine(routes[lineNumber], 0.5);
  });
  return positions;
};

export {
  compareLineNumbers,
  contrastPatterns,
  formatLineName,
  getFirstRoutePerLine,
  getFoliLineList,
  getLabelPositions,
  getPointAlongLine,
};
