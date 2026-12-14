import { getCultureRouteUnits } from '../cultureRouteUtils';

const unit = (id, routeId, createdTime) => ({
  id, mobile_unit_group: { id: routeId }, created_time: createdTime,
});

describe('getCultureRouteUnits', () => {
  it('returns the stops of the route in creation order', () => {
    const units = [
      unit('third', 'route', '2023-05-01T10:00:00.300000+03:00'),
      unit('other', 'other-route', '2023-05-01T09:00:00+03:00'),
      unit('first', 'route', '2023-05-01T10:00:00+03:00'),
      unit('second', 'route', '2023-05-01T10:00:00.000400+03:00'),
    ];

    expect(getCultureRouteUnits(units, 'route').map(item => item.id))
      .toEqual(['first', 'second', 'third']);
  });

  it('compares times across time zone offsets', () => {
    const units = [
      // 07:30 UTC, but sorts first as a string
      unit('later', 'route', '2023-05-01T09:30:00+02:00'),
      // 07:00 UTC
      unit('earlier', 'route', '2023-05-01T10:00:00+03:00'),
    ];

    expect(getCultureRouteUnits(units, 'route').map(item => item.id)).toEqual(['earlier', 'later']);
  });

  it('returns an empty list without data or route', () => {
    expect(getCultureRouteUnits([], 'route')).toEqual([]);
    expect(getCultureRouteUnits(null, 'route')).toEqual([]);
    expect(getCultureRouteUnits([unit('a', 'route', '')], null)).toEqual([]);
  });

  it('does not change the given list', () => {
    const units = [unit('b', 'route', '2023-05-02T00:00:00Z'), unit('a', 'route', '2023-05-01T00:00:00Z')];

    getCultureRouteUnits(units, 'route');

    expect(units.map(item => item.id)).toEqual(['b', 'a']);
  });
});
