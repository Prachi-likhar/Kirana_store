import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import hi from './locales/hi.json';
import hinglish from './locales/hinglish.json';
import en from './locales/en.json';
import mr from './locales/mr.json';
import gu from './locales/gu.json';
import bn from './locales/bn.json';
import ta from './locales/ta.json';
import te from './locales/te.json';

i18n.use(initReactI18next).init({
  resources: {
    hi: { translation: hi },
    hinglish: { translation: hinglish },
    en: { translation: en },
    mr: { translation: mr },
    gu: { translation: gu },
    bn: { translation: bn },
    ta: { translation: ta },
    te: { translation: te },
  },
  lng: 'hi',
  fallbackLng: 'hi',
  interpolation: { escapeValue: false },
});

export default i18n;
