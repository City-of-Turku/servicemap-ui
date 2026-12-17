import { getLineLengthKm, getPointInArea } from '../utils';

describe('getLineLengthKm', () => {
  // One hundredth of a degree of latitude is about 1.11 km
  const line = [[60.45, 22.26], [60.46, 22.26], [60.47, 22.26]];

  it('returns the length of a line', () => {
    expect(getLineLengthKm(line)).toBeCloseTo(2.22, 1);
  });

  it('adds up the lines of a multiline', () => {
    expect(getLineLengthKm([line, line])).toBeCloseTo(4.45, 1);
  });

  it('returns 0 without coordinates', () => {
    expect(getLineLengthKm([])).toBe(0);
    expect(getLineLengthKm(undefined)).toBe(0);
  });
});

describe('getPointInArea', () => {
  // A U-shaped area, whose centre is outside of it
  const uShape = [[0, 0], [0, 3], [3, 3], [3, 2], [1, 2], [1, 1], [3, 1], [3, 0], [0, 0]];
  // Strictly inside: a point on the outline would put the marker half outside the area
  const isInUShape = ([lat, lng]) => lat > 0 && lat < 3 && lng > 0 && lng < 3 && !(lat >= 1 && lng >= 1 && lng <= 2);

  it('returns a point inside a concave area', () => {
    expect(isInUShape(getPointInArea([uShape]))).toBe(true);
  });

  it('accepts a single ring and several polygons', () => {
    expect(isInUShape(getPointInArea(uShape))).toBe(true);
    expect(isInUShape(getPointInArea([[uShape]]))).toBe(true);
  });

  it('returns a point outside the holes of an area', () => {
    const square = [[0, 0], [0, 4], [4, 4], [4, 0], [0, 0]];
    const hole = [[1, 1], [1, 3], [3, 3], [3, 1], [1, 1]];
    const [lat, lng] = getPointInArea([square, hole]);
    const isInHole = lat >= 1 && lat <= 3 && lng >= 1 && lng <= 3;
    expect(lat > 0 && lat < 4 && lng > 0 && lng < 4 && !isInHole).toBe(true);
  });

  it('does not return a point on the edge of a hole', () => {
    const square = [[0, 0], [0, 4], [4, 4], [4, 0]];
    // The top edge of the hole is on the line halfway up the area
    const hole = [[1, 1], [1, 3], [2, 3], [2, 1]];
    const [lat, lng] = getPointInArea([square, hole]);
    const isInOrOnHole = lat >= 1 && lat <= 2 && lng >= 1 && lng <= 3;
    expect(lat > 0 && lat < 4 && lng > 0 && lng < 4 && !isInOrOnHole).toBe(true);
  });

  it('returns a point inside an area whose first vertex is not repeated at the end', () => {
    const [lat, lng] = getPointInArea([[60.45, 22.26], [60.45, 22.28], [60.47, 22.26]]);
    expect(lat > 60.45 && lat < 60.47 && lng > 22.26 && lng < 22.28).toBe(true);
    expect(isInUShape(getPointInArea([uShape.slice(0, -1)]))).toBe(true);
  });

  it('returns null without coordinates', () => {
    expect(getPointInArea([])).toBeNull();
    expect(getPointInArea(undefined)).toBeNull();
  });
});
