export const cultureRouteUnitOptions = {
  type_name: 'CultureRouteUnit',
  page_size: 200,
};

// Stops of one import are created within milliseconds, but Date keeps only milliseconds,
// so the microseconds of the timestamp are compared separately
const getMicroseconds = time => Number((time?.match(/\.(\d+)/)?.[1] ?? '').padEnd(6, '0').slice(3, 6));

const compareCreatedTime = (a, b) => (
  (Date.parse(a.created_time) - Date.parse(b.created_time))
  || (getMicroseconds(a.created_time) - getMicroseconds(b.created_time))
  || 0
);

/**
 * Returns the stops of a culture route in route order.
 * The API has no order field: the importer saves the stops in the order of the route file,
 * so creation time gives the route order (the API itself returns the newest first).
 * @param {Array} units all culture route units
 * @param {string} routeId id of the route (mobile unit group)
 * @returns {Array}
 */
export const getCultureRouteUnits = (units, routeId) => {
  if (!units?.length || !routeId) return [];
  return units
    .filter(item => item.mobile_unit_group?.id === routeId)
    .sort(compareCreatedTime);
};


const removeAudioFileSizes = text => text?.replace(/Latauskoko ~90M|koko ~43M|Size ~6MB/gi, '');

export const getCultureRouteDescription = (route, getLocaleText) => getLocaleText({
  fi: removeAudioFileSizes(route.description),
  en: removeAudioFileSizes(route.description_en),
  sv: route.description_sv,
});
