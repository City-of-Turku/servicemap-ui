import { getLineLengthKm } from '../utils';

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
