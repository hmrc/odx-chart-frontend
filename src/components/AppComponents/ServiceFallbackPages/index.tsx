import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { getCurrentLanguage } from "../../helpers/utils";
import { Link } from 'hmrc-gds-react-components';
import MainWrapper from '../../BaseComponents/MainWrapper';
import setPageTitle from "../../helpers/setPageTitleHelpers";

interface ServiceFallbackPagesProps {
  shuttered: boolean;
  outage: boolean;
  time: string;
  date: string;
  time_cy: string;
  date_cy: string;
}

export default function ServiceFallbackPages({
  serviceStatus,
}: {
  serviceStatus: ServiceFallbackPagesProps;
}) {
  const { shuttered, outage, time, date, time_cy, date_cy } = serviceStatus;
  const { t } = useTranslation();
  const lang = getCurrentLanguage();

  let timeWithLocale = time;
  let dateWithLocale = date;

  if (lang.toLowerCase() === "cy") {
    timeWithLocale = time_cy;
    dateWithLocale = date_cy;
  }

  function getFallbackPage() {
    if (outage) {
      return (
        <>
          <h1 className="govuk-heading-l">{t("SERVICE_NOT_AVAILABLE")}</h1>
          <p className="govuk-body">
            {t("YOU_WILL_BE_ABLE_TO_USE_SERVICE")} {timeWithLocale} {t("ON")}{" "}
            {dateWithLocale}
          </p>
          <p className="govuk-body">
            <a
              target="_blank"
              rel="noreferrer noopener"
              href="https://www.gov.uk/government/organisations/hm-revenue-customs/contact/self-assessment"
              className="govuk-link"
            >
              Contact HMRC about {t("OPENS_IN_NEW_TAB")}
            </a>{" "}
            {t("IF_YOU_NEED_TO_SPEAK")}
          </p>
        </>
      );
    }

    if (shuttered) {
      return (
        <>
          <h1 className="govuk-heading-l">
            {t("SHUTTER_SERVICE_UNAVAILABLE")}
          </h1>
          <p className="govuk-body">{t("SHUTTER_USE_SERVICE_LATER_MESSAGE")}</p>
          <p className='govuk-body'>{t("RETURN_TO_GUIDANCE")}{' '}
            <Link
              opensInNewTab
              href="https://www.gov.uk/complain-about-hmrc"
            >
              {t("COMPLAINT_ABOUT_HMRC")} {t("OPENS_IN_NEW_TAB")}
            </Link>
          </p>
        </>
      );
    }
  }

  useEffect(() => {
    setPageTitle();
  }, [lang]);

  return (
    <MainWrapper>{getFallbackPage()}</MainWrapper>
  );
}
