import { getSiteLocations, getSiteMarkers } from '../siteLocations';

const areas = [{ extra: { minuutit: 5 }, geometry_coords: [[[60.44, 22.24], [60.46, 22.26], [60.44, 22.26]]] }];
const schoolLocation = {
  name: 'Kastun päiväkoti (Pyörämäentie 4)', unit_id: 1400, lat: 60.46, lon: 22.2,
};
const kindergarten = {
  id: 'schools-Kastun päiväkoti',
  name: 'Kastun päiväkoti',
  category: 'schools',
  areas,
  siteLocations: [schoolLocation],
};
// A school in the same building as the kindergarten, so the site location is the same.
const school = { ...kindergarten, id: 'schools-Kastun koulu', name: 'Kastun koulu' };
const busGroup = {
  id: 'busStops-Suikkilantie',
  name: 'Suikkilantie',
  category: 'busStops',
  areas,
  siteLocations: [
    {
      name: 'Suikkilantie', stop_codes: ['101'], lat: 60.45, lon: 22.25,
    },
    {
      name: 'Suikkilantie', stop_codes: ['102'], lat: 60.451, lon: 22.251,
    },
  ],
};

describe('getSiteLocations', () => {
  it('uses the locations resolved by the backend', () => {
    expect(getSiteLocations(kindergarten)).toEqual([{ ...schoolLocation, approximate: false }]);
    expect(getSiteLocations(busGroup).map(location => location.stop_codes)).toEqual([['101'], ['102']]);
  });

  it('leaves out locations with invalid coordinates', () => {
    const siteLocations = [
      { name: 'Suikkilantie', lat: '60.45', lon: '22.25' },
      { name: 'Suikkilantie', lat: null, lon: 22.25 },
      busGroup.siteLocations[0],
    ];
    expect(getSiteLocations({ ...busGroup, siteLocations }).map(location => location.stop_codes)).toEqual([['101']]);
    // Without valid locations, the approximate location is used.
    const [location] = getSiteLocations({ ...busGroup, siteLocations: siteLocations.slice(0, 2) });
    expect(location.approximate).toBe(true);
    expect(getSiteMarkers([{ ...busGroup, siteLocations: siteLocations.slice(0, 2) }])).toHaveLength(1);
  });

  it('falls back to the center of the smallest area when the site was not found', () => {
    const [location] = getSiteLocations({ ...busGroup, siteLocations: [] });
    expect(location.approximate).toBe(true);
    expect(location.name).toBe('Suikkilantie');
    expect(location.lat).toBeCloseTo(60.45);
    expect(location.lon).toBeCloseTo(22.25);
  });
});

describe('getSiteMarkers', () => {
  it('combines sites at the same location into one marker', () => {
    const markers = getSiteMarkers([kindergarten, school, busGroup]);

    expect(markers).toHaveLength(3);
    expect(markers[0].isBusStop).toBe(false);
    expect(markers[0].name).toBe('Kastun päiväkoti (Pyörämäentie 4)');
    expect(markers[0].groups.map(group => group.id)).toEqual([kindergarten.id, school.id]);
    expect(markers[0].names).toEqual(['Kastun päiväkoti (Pyörämäentie 4)', 'Kastun koulu']);
    expect(markers.filter(marker => marker.isBusStop)).toHaveLength(2);
  });

  it('adds a site only once to a marker, if its locations round to the same marker', () => {
    const sameLocation = {
      ...busGroup,
      siteLocations: [
        busGroup.siteLocations[0],
        { ...busGroup.siteLocations[0], stop_codes: ['103'], lat: 60.450001 },
      ],
    };
    const markers = getSiteMarkers([sameLocation]);

    expect(markers).toHaveLength(1);
    expect(markers[0].groups.map(group => group.id)).toEqual([busGroup.id]);
    expect(markers[0].names).toEqual(['Suikkilantie']);
  });

  it('uses the name of the site, if the location has only a part of it', () => {
    const intersection = {
      ...busGroup,
      id: 'busStops-Markulantie x Raunistulan puistotie',
      name: 'Markulantie x Raunistulan puistotie',
      areas: [{ ...areas[0], name_fi: 'Markulantie x Raunistulan puistotie' }],
      siteLocations: [{
        name: 'Markulantie', stop_codes: ['301'], lat: 60.47, lon: 22.28,
      }],
    };
    const typo = {
      ...busGroup,
      id: 'busStops-Jakon Bremerin katu',
      name: 'Jakon Bremerin katu',
      areas: [{ ...areas[0], name_fi: 'Jakon Bremerin katu' }],
      siteLocations: [{
        name: 'Jakob Bremerin katu', stop_codes: ['401'], lat: 60.48, lon: 22.29,
      }],
    };
    // A site sharing a name with others has the municipality in its name, the stop does not.
    const sharedName = {
      ...busGroup,
      id: 'busStops-Asema (Kaarina)',
      name: 'Asema (Kaarina)',
      areas: [{ ...areas[0], name_fi: 'Asema' }],
      siteLocations: [{
        name: 'Asema', stop_codes: ['501'], lat: 60.41, lon: 22.4,
      }],
    };

    expect(getSiteMarkers([intersection, typo, sharedName]).map(marker => marker.name)).toEqual([
      'Markulantie x Raunistulan puistotie',
      'Jakon Bremerin katu',
      'Asema (Kaarina)',
    ]);
    // Units have a longer name with the address.
    expect(getSiteMarkers([{ ...kindergarten, areas: [{ ...areas[0], name_fi: 'Kastun päiväkoti' }] }])[0].name)
      .toBe('Kastun päiväkoti (Pyörämäentie 4)');
  });

  it('has no approximate marker before the geometries of a site without location are fetched', () => {
    const areasWithoutGeometry = [{ id: '1', extra: { minuutit: 5 } }];
    expect(getSiteMarkers([{ ...busGroup, siteLocations: [], areas: areasWithoutGeometry }])).toEqual([]);
  });

  it('returns no markers without selections', () => {
    expect(getSiteMarkers([])).toEqual([]);
  });
});
