export const formatTrailLength = lengthKm => lengthKm?.toString().replace('.', ',');

/**
 * @param {Object} trail
 * @param {function} getLocaleTextWithLang
 * @returns {{ text: string, lang: ?string }} the trail's description in the UI language, or in another one
 */
export const getTrailInfo = (trail, getLocaleTextWithLang) => getLocaleTextWithLang({
  fi: trail.extra?.info_fi,
  en: trail.extra?.info_en,
  sv: trail.extra?.info_se,
});
