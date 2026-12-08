import { SignoutComponent } from "hmrc-gds-react-components";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import PageLayout from '../../components/AppComponents/Layout/pageLayout';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';

const Signout = (props) => {
  const [isAnsSaved, setIsAnsSaved] = useState(null);
  const [baseUrl, setBaseUrl] = useState("");
  const { t } = useTranslation();

  useEffect(() => {
    setIsAnsSaved(sessionStorage.getItem('isAnsSaved'));
  }, [t]);

  useEffect(() => {
    setBaseUrl(props.baseurl);
    setPageTitle();
  }, []);

  function returnToLandingPage() {
    sessionStorage.removeItem('isAnsSaved');
    window.location.href = `${baseUrl}`;
  }

  return (
    <PageLayout handleServiceNameClick={returnToLandingPage}>
      <MainWrapper>
        <SignoutComponent
          heading={t("FOR_YOUR_SECURITY_WE_SIGNED_YOU_OUT")}
          signOutText={isAnsSaved && t('YOUR_ANSWERS_WILL_BE_SAVED')}
          signInHandler={returnToLandingPage}
          buttonText={t("SIGN_IN")}
        />
      </MainWrapper>
    </PageLayout>
  );
};

export default Signout;
