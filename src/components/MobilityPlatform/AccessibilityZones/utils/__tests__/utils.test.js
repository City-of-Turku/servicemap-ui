import {
  accessibilityZoneCategories,
  getAccessibilityZoneLineStyle,
  getSiteBounds,
  getSiteCenter,
  hasGeometry,
  isGeometryLoaded,
  getAreaLabelPosition,
  getAreaLineStyle,
  getCategoryLegend,
  getAreaSpeed,
  getAreaTransport,
  groupAccessibilityZones,
  isTransportType,
} from '../utils';

const getCategory = key => accessibilityZoneCategories.find(category => category.key === key);

const createArea = (id, name, kulkumuoto, minuutit) => ({
  id,
  name_fi: name,
  extra: { kulkumuoto, minuutit },
  geometry_coords: [[[60.45, 22.26], [60.46, 22.27], [60.45, 22.28]]],
});

const schoolAreas = [
  createArea('1', 'Paattisten koulu', 'kävely', 10),
  createArea('2', 'Paattisten koulu', 'kävely', 5),
  createArea('3', 'Paattisten koulu', 'pyöräily', 5),
  createArea('4', 'Kastun päiväkoti', 'kävely, 4 km/h', 20),
  createArea('5', 'Kastun päiväkoti', 'pyöräily, 10 km/h', 10),
  createArea('6', 'Skanssi', 'bussi', 20),
];

describe('isTransportType', () => {
  it('matches transport types regardless of case and speed suffix', () => {
    expect(isTransportType(createArea('1', 'A', 'Kävely 4,6 km/h', 5), 'walking')).toBe(true);
    expect(isTransportType(createArea('1', 'A', 'kävely, 4 km/h', 5), 'walking')).toBe(true);
    expect(isTransportType(createArea('1', 'A', 'Pyöräily 15 km/h', 5), 'cycling')).toBe(true);
    expect(isTransportType(createArea('1', 'A', 'Pyöräily 15 km/h', 5), 'walking')).toBe(false);
    expect(isTransportType(createArea('1', 'A', 'bussi', 5), 'walking')).toBe(false);
    expect(isTransportType({}, 'walking')).toBe(false);
  });
});

describe('getAreaTransport', () => {
  it('resolves the mode of transport of an area', () => {
    expect(getAreaTransport(createArea('1', 'A', 'Kävely 4,6 km/h', 5))).toBe('walking');
    expect(getAreaTransport(createArea('1', 'A', 'pyöräily, 10 km/h', 5))).toBe('cycling');
    expect(getAreaTransport(createArea('1', 'A', 'bussi', 5))).toBeNull();
  });
});

describe('groupAccessibilityZones', () => {
  it('groups walking and cycling areas of a site together', () => {
    const groups = groupAccessibilityZones(schoolAreas, getCategory('schools'));

    expect(groups.map(group => group.name)).toEqual(['Kastun päiväkoti', 'Paattisten koulu']);
    const paattinen = groups[1];
    expect(paattinen.id).toBe('schools-Paattisten koulu');
    expect(paattinen.category).toBe('schools');
    expect(paattinen.modes).toEqual([
      { transport: 'walking', minutes: [5, 10], speed: null },
      { transport: 'cycling', minutes: [5], speed: null },
    ]);
    expect(groups[0].modes).toEqual([
      { transport: 'walking', minutes: [20], speed: '4 km/h' },
      { transport: 'cycling', minutes: [10], speed: '10 km/h' },
    ]);
  });

  it('sorts the areas from the largest to the smallest by the reach of the mode of transport', () => {
    const groups = groupAccessibilityZones(schoolAreas, getCategory('schools'));

    expect(groups[1].areas.map(area => area.id)).toEqual(['3', '1', '2']);
    expect(groups[0].areas.map(area => area.id)).toEqual(['5', '4']);
  });

  it('does not include areas of other transport types', () => {
    const groups = groupAccessibilityZones(schoolAreas, getCategory('schools'));

    expect(groups.flatMap(group => group.areas).map(area => area.id)).not.toContain('6');
  });

  it('does not include areas without a travel time', () => {
    const areas = [createArea('1', 'Kohmo', 'kävely', 5), createArea('2', 'Kohmo', 'kävely', undefined)];
    const [group] = groupAccessibilityZones(areas, getCategory('busStops'));

    expect(group.areas.map(area => area.id)).toEqual(['1']);
    expect(group.modes).toEqual([{ transport: 'walking', minutes: [5], speed: null }]);
  });

  it('separates sites with the same name by the site id of the backend, also in the name', () => {
    const createSiteArea = (id, minuutit, siteId) => {
      const area = createArea(id, 'Asema', 'kävely', minuutit);
      return { ...area, extra: { ...area.extra, site_id: siteId } };
    };
    const areas = [
      createSiteArea('1', 10, 'Asema (Turku)'),
      createSiteArea('2', 10, 'Asema (Kaarina)'),
      createSiteArea('3', 5, 'Asema (Kaarina)'),
    ];
    const groups = groupAccessibilityZones(areas, getCategory('busStops'));

    expect(groups.map(group => group.id)).toEqual([
      'busStops-Asema (Kaarina)',
      'busStops-Asema (Turku)',
    ]);
    expect(groups.map(group => group.name)).toEqual(['Asema (Kaarina)', 'Asema (Turku)']);
    expect(groups.map(group => group.areas.map(area => area.id))).toEqual([['2', '3'], ['1']]);
  });

  it('returns an empty array for empty data', () => {
    expect(groupAccessibilityZones([], getCategory('busStops'))).toEqual([]);
    expect(groupAccessibilityZones(undefined, getCategory('busStops'))).toEqual([]);
  });
});

describe('getAccessibilityZoneLineStyle', () => {
  it('uses the same color for the same ring of walking and cycling zones', () => {
    expect(getAccessibilityZoneLineStyle(0, 'walking', false)).toEqual({
      color: 'rgba(15, 115, 6, 255)', weight: 3, dashArray: '12 6 3',
    });
    expect(getAccessibilityZoneLineStyle(0, 'cycling', false)).toEqual({
      color: 'rgba(15, 115, 6, 255)', weight: 3, dashArray: null,
    });
    expect(getAccessibilityZoneLineStyle(2, 'walking', false).color).toBe('rgba(163, 79, 0, 255)');
  });

  it('separates rings by bright colors on the contrast map', () => {
    expect(getAccessibilityZoneLineStyle(1, 'walking', true)).toEqual({
      color: 'rgba(86, 180, 233, 255)', weight: 4, dashArray: '12 6 3',
    });
    const colors = [0, 1, 2, 3, 4, 5].map(ringIndex => getAccessibilityZoneLineStyle(ringIndex, 'cycling', true).color);
    expect(new Set(colors).size).toBe(6);
    // White, the color of the map, is the last one, also for rings without a color of their own.
    expect(colors[5]).toBe('rgba(255, 255, 255, 255)');
    expect(getAccessibilityZoneLineStyle(6, 'cycling', true).color).toBe('rgba(255, 255, 255, 255)');
  });

  it('falls back to black for rings without a color', () => {
    expect(getAccessibilityZoneLineStyle(6, 'cycling', false).color).toBe('rgba(0, 0, 0, 255)');
    expect(getAccessibilityZoneLineStyle(-1, 'cycling', false).color).toBe('rgba(0, 0, 0, 255)');
  });
});

describe('hasGeometry', () => {
  it('is true only for groups with areas whose geometries have been fetched', () => {
    const coords = [[[60.1, 22.1], [60.2, 22.2], [60.3, 22.3]]];
    expect(hasGeometry({ areas: [{ geometry_coords: coords }] })).toBe(true);
    expect(hasGeometry({ areas: [{}] })).toBe(false);
    expect(hasGeometry({ areas: [] })).toBe(false);
    expect(isGeometryLoaded({ areas: [] })).toBe(true);
    expect(isGeometryLoaded({ areas: [{}] })).toBe(false);
    expect(isGeometryLoaded({ areas: [{}], geometryError: true })).toBe(true);
  });
});

describe('getAreaLineStyle', () => {
  it('styles a travel time the same way at every site of the category', () => {
    const groups = groupAccessibilityZones(schoolAreas, getCategory('schools'));
    // Travel times of the category: 5, 10 and 20 minutes.
    expect(groups.map(group => group.legendMinutes)).toEqual([[5, 10, 20], [5, 10, 20]]);
    const areaStyle = id => {
      const group = groups.find(item => item.areas.some(area => area.id === id));
      return getAreaLineStyle(group, group.areas.find(area => area.id === id), false);
    };

    expect(areaStyle('2')).toEqual(getAccessibilityZoneLineStyle(0, 'walking', false));
    expect(areaStyle('1')).toEqual(getAccessibilityZoneLineStyle(1, 'walking', false));
    expect(areaStyle('3')).toEqual(getAccessibilityZoneLineStyle(0, 'cycling', false));
    // 10 minutes has the same color at both sites, 20 minutes its own one.
    expect(areaStyle('5').color).toBe(areaStyle('1').color);
    expect(areaStyle('4')).toEqual(getAccessibilityZoneLineStyle(2, 'walking', false));
  });
});

describe('getAreaLabelPosition', () => {
  const polygon = [[[60.40, 22.20], [60.50, 22.25], [60.45, 22.30], [60.35, 22.22]]];
  it('puts the label of a walking area at its north and of a cycling area at its south', () => {
    expect(getAreaLabelPosition({ ...createArea('1', 'A', 'Kävely 4,6 km/h', 5), geometry_coords: polygon }))
      .toEqual([60.50, 22.25]);
    expect(getAreaLabelPosition({ ...createArea('1', 'A', 'Pyöräily 15 km/h', 5), geometry_coords: polygon }))
      .toEqual([60.35, 22.22]);
    expect(getAreaLabelPosition({ ...createArea('1', 'A', 'kävely', 5), geometry_coords: undefined })).toBeNull();
  });
});

describe('getCategoryLegend', () => {
  it('has the travel times of the category and the speed of a mode only if it is the same at every site', () => {
    const groups = groupAccessibilityZones(schoolAreas, getCategory('schools'));

    expect(getCategoryLegend(groups)).toEqual({
      minutes: [5, 10, 20],
      modes: [
        { transport: 'walking', speed: null },
        { transport: 'cycling', speed: null },
      ],
    });
    const kastu = groups.filter(group => group.name === 'Kastun päiväkoti');
    expect(getCategoryLegend(kastu).modes).toEqual([
      { transport: 'walking', speed: '4 km/h' },
      { transport: 'cycling', speed: '10 km/h' },
    ]);
    expect(getCategoryLegend([])).toEqual({ minutes: [], modes: [] });
  });
});

describe('site location helpers', () => {
  const group = {
    id: 'busStops-Kauppatori',
    name: 'Kauppatori',
    category: 'busStops',
    areas: [
      {
        extra: { minuutit: 10, kulkumuoto: 'Kävely 4,6 km/h' },
        geometry_coords: [[[60.40, 22.20], [60.50, 22.30], [60.40, 22.30]]],
      },
      {
        extra: { minuutit: 5, kulkumuoto: 'Kävely 4,6 km/h' },
        geometry_coords: [[[60.44, 22.24], [60.46, 22.26], [60.44, 22.26]]],
      },
    ],
  };

  it('uses the smallest (last) area for the bounds and center of the site', () => {
    expect(getSiteBounds(group)).toEqual({
      minLat: 60.44, minLon: 22.24, maxLat: 60.46, maxLon: 22.26,
    });
    const center = getSiteCenter(group);
    expect(center.lat).toBeCloseTo(60.45);
    expect(center.lon).toBeCloseTo(22.25);
    expect(getSiteCenter({ areas: [] })).toBeNull();
  });

  it('reads the speed from the mode of transport', () => {
    expect(getAreaSpeed(group.areas[0])).toBe('4,6 km/h');
    expect(getAreaSpeed({ extra: { kulkumuoto: 'kävely' } })).toBeNull();
  });
});

describe('site locations of groups', () => {
  it('takes the site locations resolved by the backend from the areas', () => {
    const location = {
      name: 'Kastun päiväkoti (Pyörämäentie 4)', unit_id: 1400, lat: 60.47, lon: 22.3,
    };
    const area = {
      ...createArea(1, 'Kastun päiväkoti', 'kävely', 10),
      extra: { kulkumuoto: 'kävely', minuutit: 10, site_locations: [location] },
    };
    const [group] = groupAccessibilityZones([area], getCategory('schools'));
    expect(group.siteLocations).toEqual([location]);
  });

  it('uses an empty list when the backend has not added site locations', () => {
    const area = createArea(1, 'Kauppatori', 'Kävely 4,6 km/h', 5);
    const [group] = groupAccessibilityZones([area], getCategory('busStops'));
    expect(group.siteLocations).toEqual([]);
  });
});
