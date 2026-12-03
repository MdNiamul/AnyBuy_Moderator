import languagesConfig from '../../../../../config/initializers/languages.rb?raw';
import { loadLocaleMessages, supportedLocales } from '../index';

const englishFiles = import.meta.glob('../locale/en/*.json', {
  eager: true,
  import: 'default',
});
const frenchFiles = import.meta.glob('../locale/fr/*.json', {
  eager: true,
  import: 'default',
});

describe('dashboard i18n', () => {
  it('includes exactly the locales enabled in the backend', () => {
    const enabledLocales = Array.from(
      languagesConfig.matchAll(/iso_639_1_code: '([^']+)', enabled: true/g),
      match => match[1]
    );

    expect(supportedLocales.sort()).toEqual(enabledLocales.sort());
  });

  it('loads and merges the selected locale files', async () => {
    const loadedMessages = {};
    const i18n = {
      setLocaleMessage: (locale, translations) => {
        loadedMessages[locale] = translations;
      },
    };
    await loadLocaleMessages(i18n, 'en');
    await loadLocaleMessages(i18n, 'fr');

    const expectedEnglish = Object.assign({}, ...Object.values(englishFiles));
    const expectedFrench = Object.assign({}, ...Object.values(frenchFiles));
    expect(loadedMessages.en).toEqual(expectedEnglish);
    expect(loadedMessages.fr).toEqual(expectedFrench);
  });
});
