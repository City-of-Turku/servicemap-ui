const routeDescriptionIds = {
  EuroVelo: 'mobilityPlatform.menu.bicycleRoutes.euroVelo',
  'Saariston rengastie': 'mobilityPlatform.menu.bicycleRoutes.archipelagoTrail',
  Aurajoentie: 'mobilityPlatform.menu.bicycleRoutes.auraRiverTrail',
};

export const getBicycleRouteDescriptionId = routeNameFi => {
  const [type, number] = routeNameFi?.split(' ') ?? [];
  if (type === 'Seutureitti') return `mobilityPlatform.menu.bicycleRoutes.regionalTrail${number}`;
  return routeDescriptionIds[routeNameFi] ?? null;
};

export const formatBicycleRouteLength = lengthInMeters => Math.round(lengthInMeters / 1000);
