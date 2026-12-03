const englishLocaleFiles = import.meta.glob('./locale/en/*.json', {
  eager: true,
  import: 'default',
});

const localeFiles = import.meta.glob(
  [
    './locale/ar/*.json',
    './locale/bg/*.json',
    './locale/ca/*.json',
    './locale/cs/*.json',
    './locale/da/*.json',
    './locale/de/*.json',
    './locale/el/*.json',
    './locale/en/*.json',
    './locale/es/*.json',
    './locale/et/*.json',
    './locale/fa/*.json',
    './locale/fi/*.json',
    './locale/fr/*.json',
    './locale/he/*.json',
    './locale/hr/*.json',
    './locale/hu/*.json',
    './locale/id/*.json',
    './locale/is/*.json',
    './locale/it/*.json',
    './locale/ja/*.json',
    './locale/ko/*.json',
    './locale/lt/*.json',
    './locale/lv/*.json',
    './locale/ml/*.json',
    './locale/nl/*.json',
    './locale/no/*.json',
    './locale/pl/*.json',
    './locale/pt/*.json',
    './locale/pt_BR/*.json',
    './locale/ro/*.json',
    './locale/ru/*.json',
    './locale/sk/*.json',
    './locale/sl/*.json',
    './locale/sr/*.json',
    './locale/sv/*.json',
    './locale/ta/*.json',
    './locale/th/*.json',
    './locale/tr/*.json',
    './locale/uk/*.json',
    './locale/uz/*.json',
    './locale/vi/*.json',
    './locale/zh_CN/*.json',
    './locale/zh_TW/*.json',
  ],
  { import: 'default' }
);
export const supportedLocales = [
  ...new Set(Object.keys(localeFiles).map(path => path.split('/')[2])),
];
const messages = {
  en: Object.assign({}, ...Object.values(englishLocaleFiles)),
};
const localeLoads = new Map();

export const loadLocaleMessages = async (i18n, locale) => {
  if (!locale) return;

  if (messages[locale]) {
    i18n.setLocaleMessage(locale, messages[locale]);
    return;
  }

  let localeLoad = localeLoads.get(locale);
  if (!localeLoad) {
    const files = Object.entries(localeFiles).filter(
      ([path]) => path.split('/')[2] === locale
    );
    if (files.length === 0) return;

    localeLoad = Promise.all(files.map(([, load]) => load())).then(
      translations => Object.assign({}, ...translations)
    );
    localeLoads.set(locale, localeLoad);
  }

  try {
    messages[locale] = await localeLoad;
  } catch (error) {
    localeLoads.delete(locale);
    throw error;
  }

  i18n.setLocaleMessage(locale, messages[locale]);
};

export default messages;
