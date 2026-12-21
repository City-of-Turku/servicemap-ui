import {
  formatLineName, getFirstRoutePerLine, getFoliLineList, getLabelPositions, getPointAlongLine,
} from '../utils';

const createRoute = (shortName, directionId) => ({
  id: `${shortName}-${directionId}`,
  extra: {
    route_short_name: shortName,
    route_long_name: `Route ${shortName}`,
    route_color: '#0bbbef',
    route_text_color: '#000000',
    direction_id: directionId,
  },
});

describe('getFirstRoutePerLine', () => {
  it('returns the first item of every line', () => {
    const data = [createRoute('2', 0), createRoute('1', 0), createRoute('2', 1), createRoute('1', 1)];

    expect(getFirstRoutePerLine(data).map(item => item.id)).toEqual(['1-0', '2-0']);
  });

  it('returns an empty list without data', () => {
    expect(getFirstRoutePerLine([])).toEqual([]);
  });
});

describe('formatLineName', () => {
  const intl = { formatMessage: ({ id }, { line }) => `${id}:${line}` };

  it('adds the long name to the line', () => {
    expect(formatLineName(intl, '1', 'Lentoasema')).toBe('mobilityPlatform.content.foliLines.line:1: Lentoasema');
  });

  it('returns only the line without a long name', () => {
    expect(formatLineName(intl, '1')).toBe('mobilityPlatform.content.foliLines.line:1');
    expect(formatLineName(intl, '1', '')).toBe('mobilityPlatform.content.foliLines.line:1');
  });
});

describe('getFoliLineList', () => {
  it('returns every line once sorted by line number', () => {
    const data = ['10A', '2Y', '1', '10', '2', '1A', '9'].flatMap(line => [createRoute(line, 0), createRoute(line, 1)]);

    const lines = getFoliLineList(data);

    expect(lines.map(line => line.shortName)).toEqual(['1', '1A', '2', '2Y', '9', '10', '10A']);
    expect(lines[0]).toEqual({
      shortName: '1', longName: 'Route 1', color: '#0bbbef', textColor: '#000000',
    });
  });

  it('returns an empty list without data', () => {
    expect(getFoliLineList([])).toEqual([]);
  });
});

describe('getPointAlongLine', () => {
  const line = [[60, 22], [60.01, 22], [60.03, 22]];

  it('returns the point at the fraction of the length of the line', () => {
    expect(getPointAlongLine(line, 0)).toEqual([60, 22]);
    expect(getPointAlongLine(line, 0.5)[0]).toBeCloseTo(60.015);
    expect(getPointAlongLine(line, 1)).toEqual([60.03, 22]);
  });
});

describe('getLabelPositions', () => {
  // Two lines on the same street, from 60.00 to 60.10, and a line elsewhere.
  const street = [[60, 22], [60.1, 22]];
  const routes = [
    { id: '1-0', geometry_coords: street, extra: { route_short_name: '1' } },
    { id: '1-1', geometry_coords: [...street].reverse(), extra: { route_short_name: '1' } },
    { id: '2-0', geometry_coords: street, extra: { route_short_name: '2' } },
    { id: '3-0', geometry_coords: [[61, 23], [61.1, 23]], extra: { route_short_name: '3' } },
    { id: '4-0', geometry_coords: [[61, 23]], extra: { route_short_name: '4' } },
  ];

  it('places the labels of lines on the same street apart from each other', () => {
    const positions = getLabelPositions(routes);

    expect(positions['1'][0]).toBeCloseTo(60.05);
    // The farthest point of line 2 from the label of line 1.
    expect(Math.abs(positions['2'][0] - positions['1'][0])).toBeCloseTo(0.04);
    expect(positions['3'][0]).toBeGreaterThanOrEqual(61);
  });

  it('does not place lines without a line geometry', () => {
    expect(getLabelPositions(routes)['4']).toBeUndefined();
  });
});
