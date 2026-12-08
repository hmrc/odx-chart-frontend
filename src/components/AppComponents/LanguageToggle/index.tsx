import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { LanguageNavigation } from "hmrc-gds-react-components";
import languageToggle from "../../helpers/languageToggleHelper";

const LanguageToggle = () => {
  const { i18n } = useTranslation();
  let lang = sessionStorage.getItem("rsdk_locale")?.substring(0, 2) || "en";
  const [selectedLang, setSelectedLang] = useState(lang);

  const changeLanguage = async (e) => {
    e.preventDefault();
    document.body.focus();
    lang = e.currentTarget.getAttribute("lang");
    setSelectedLang(lang);
    await languageToggle(lang, i18n);

    const pCore = typeof window !== 'undefined' ? (window as any).PCore : undefined;
    if (pCore) {
      pCore.getEnvironmentInfo().setLocale(`${lang}_GB`);
      pCore.getPubSubUtils().publish('languageToggleTriggered', { language: lang, localeRef: [] });
    }
  };

  useEffect(() => {
    document.documentElement.lang = selectedLang;
  }, [selectedLang]);

  return (
    <LanguageNavigation.Root aria-label={
      selectedLang === "cy"
        ? "Switcher iaith"
        : "Language switcher"
    }
    >
      <LanguageNavigation.List>
        <LanguageNavigation.ListItem>
          <LanguageNavigation.Item
            lang="en"
            current={selectedLang === "en"}
            href="?lang=en"
            onClick={changeLanguage}
            languageDescriptionText="Change the language to English"
            announcementText="Language changed to English">
            ENG
          </LanguageNavigation.Item>
        </LanguageNavigation.ListItem>
        <LanguageNavigation.ListItem>
          <LanguageNavigation.Item
            lang="cy"
            current={selectedLang === "cy"}
            href="?lang=cy"
            onClick={changeLanguage}
            languageDescriptionText="Newid yr iaith i'r Gymraeg"
            announcementText="Iaith wedi newid i Gymraeg"
          >
            CYM
          </LanguageNavigation.Item>
        </LanguageNavigation.ListItem>
      </LanguageNavigation.List>
    </LanguageNavigation.Root>

  );
};

export default LanguageToggle;
