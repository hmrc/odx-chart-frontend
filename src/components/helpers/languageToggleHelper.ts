import { i18n } from 'i18next';

const languageToggle = (lang: string, i18nRef: i18n) => {
  sessionStorage.setItem('rsdk_locale', `${lang}_GB`);
  return i18nRef.changeLanguage(lang);
};

export default languageToggle;
