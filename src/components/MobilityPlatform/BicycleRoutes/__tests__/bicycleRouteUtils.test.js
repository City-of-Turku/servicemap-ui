import { formatBicycleRouteLength, getBicycleRouteDescriptionId } from '../bicycleRouteUtils';

describe('getBicycleRouteDescriptionId', () => {
  it('returns the description of a named route', () => {
    expect(getBicycleRouteDescriptionId('EuroVelo')).toBe('mobilityPlatform.menu.bicycleRoutes.euroVelo');
    expect(getBicycleRouteDescriptionId('Aurajoentie')).toBe('mobilityPlatform.menu.bicycleRoutes.auraRiverTrail');
  });

  it('returns the description of a regional route by its number', () => {
    expect(getBicycleRouteDescriptionId('Seutureitti 3')).toBe('mobilityPlatform.menu.bicycleRoutes.regionalTrail3');
  });

  it('returns null for a route without a description', () => {
    expect(getBicycleRouteDescriptionId('Muu reitti')).toBeNull();
    expect(getBicycleRouteDescriptionId(undefined)).toBeNull();
  });
});

describe('formatBicycleRouteLength', () => {
  it('rounds meters to kilometers', () => {
    expect(formatBicycleRouteLength(12600)).toBe(13);
  });
});
