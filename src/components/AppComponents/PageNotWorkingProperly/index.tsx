import { useTranslation } from "react-i18next";
import useHMRCExternalLinks from "../../helpers/hooks/HMRCExternalLinks";
import { Link } from 'hmrc-gds-react-components';

const PageNotWorkingProperly = () => {
  const { t } = useTranslation();
  const { hmrcURL } = useHMRCExternalLinks();

  return (
    <p className="govuk-body">
      <Link
        className="govuk-link"
        rel="noreferrer noopener"
        target="_blank"
        href={`${hmrcURL}contact/report-technical-problem?service=CHARTODX&referrerUrl=${window.location}`}
      >
        {t("PAGE_NOT_WORKING_PROPERLY")} {t("OPENS_IN_NEW_TAB")}
      </Link>
    </p>
  );
};

export default PageNotWorkingProperly;
