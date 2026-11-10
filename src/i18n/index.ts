import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

import frCommon from './locales/fr/common.json';
import frOnboarding from './locales/fr/onboarding.json';
import frDashboard from './locales/fr/dashboard.json';
import frReports from './locales/fr/reports.json';
import frProducts from './locales/fr/products.json';
import frSettings from './locales/fr/settings.json';
import enCommon from './locales/en/common.json';
import enOnboarding from './locales/en/onboarding.json';
import enDashboard from './locales/en/dashboard.json';
import enReports from './locales/en/reports.json';
import enProducts from './locales/en/products.json';
import enSettings from './locales/en/settings.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    debug: import.meta.env.DEV,
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en'],
    nonExplicitSupportedLngs: true,
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    ns: ['common', 'onboarding', 'dashboard', 'reports', 'products', 'settings'],
    defaultNS: 'common',
    resources: {
      fr: { common: frCommon, onboarding: frOnboarding, dashboard: frDashboard, reports: frReports, products: frProducts, settings: frSettings },
      en: { common: enCommon, onboarding: enOnboarding, dashboard: enDashboard, reports: enReports, products: enProducts, settings: enSettings },
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
    },
  });

export default i18n;
export type SupportedLanguage = 'fr' | 'en';
export const SUPPORTED_LANGUAGES: { code: SupportedLanguage; label: string; flag: string }[] = [
  { code: 'fr', label: 'Français', flag: '🇧🇫' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];
