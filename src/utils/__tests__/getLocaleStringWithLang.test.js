import { getLocaleStringWithLang } from '../useLocaleText';

describe('getLocaleStringWithLang', () => {
  it('returns the text in the locale without a language', () => {
    expect(getLocaleStringWithLang('en', { fi: 'Polku', en: 'Trail' })).toEqual({ text: 'Trail', lang: null });
  });

  it('returns a text in another language with its language', () => {
    expect(getLocaleStringWithLang('sv', { fi: 'Polku', en: 'Trail', sv: null })).toEqual({ text: 'Polku', lang: 'fi' });
  });

  it('returns an empty text when there is none', () => {
    expect(getLocaleStringWithLang('fi', { fi: '', en: null })).toEqual({ text: '', lang: null });
  });
});
