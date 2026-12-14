import { useCallback } from 'react';
import { useSelector } from 'react-redux';

// This returns correct string from text object according to locale
export const getLocaleString = (locale, obj) => {
  let value;
  Object.keys(obj).forEach((key) => {
    if (key === locale && obj[key]) {
      value = obj[key];
    }
  });
  // Default rerturned string is the first one listed that is not empty string
  if (!value) {
    value = Object.values(obj).find(value => value?.length);
  }
  return value || '';
};

/**
 * Like getLocaleString, but also tells the language of a fallback text, for its lang attribute.
 * @returns {{ text: string, lang: ?string }} lang is null when the text is in the given locale
 */
export const getLocaleStringWithLang = (locale, obj) => {
  if (obj[locale]) return { text: obj[locale], lang: null };
  const fallback = Object.entries(obj).find(([, value]) => value?.length);
  return fallback ? { text: fallback[1], lang: fallback[0] } : { text: '', lang: null };
};

export const useLocaleTextWithLang = () => {
  const locale = useSelector(state => state.user.locale);
  return useCallback(obj => getLocaleStringWithLang(locale, obj), [locale]);
};

const useLocaleText = () => {
  const locale = useSelector(state => state.user.locale);
  return useCallback(obj => getLocaleString(locale, obj), [locale]);
};

export default useLocaleText;
