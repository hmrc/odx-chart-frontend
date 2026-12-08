import React, { useEffect, useState } from "react";
import { Heading, Link, NotificationBanner, NotificationBannerTypes, StartButton, WarningText } from "hmrc-gds-react-components";
import { useTranslation } from "react-i18next";
import { getCurrentLanguage } from "../../components/helpers/utils";
import PortalPage from './PortalPage';
import { C11nEnv } from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';
import MainWrapper from '../../components/BaseComponents/MainWrapper';

const StartPage: React.FC<{
  onStart: React.MouseEventHandler;
  assignmentPConn: C11nEnv;
  setShowLandingPage?: React.Dispatch<React.SetStateAction<boolean>>;
  setDisplayBackLink?: React.Dispatch<React.SetStateAction<boolean>>;
  showPortalBanner?: boolean;
}> = ({ onStart, assignmentPConn, setShowLandingPage, setDisplayBackLink, showPortalBanner }) => {
  const [inProgressClaims, setInProgressClaims] = useState([]);
  const [submittedClaims, setSubmittedClaims] = useState([]);
  const [userName, setUserName] = useState('');
  const [oldComplaintsSvcUrl, setOldComplaintsSvcUrl] = useState('');
  const { t } = useTranslation();
  const currentLanguage = getCurrentLanguage();

  async function fetchClaimsData() {
    try {
      const resp = await PCore.getDataPageUtils().getPageDataAsync("D_MyComplaints", "root", { Language: currentLanguage }, { invalidateCache: true });
      const respArray = Array.isArray(resp) ? resp : [resp];
      const inProgressData = await respArray[0].InProgress.pxResults;
      const submittedData = await respArray[0].Submitted.pxResults;
      setInProgressClaims(inProgressData);
      setSubmittedClaims(submittedData);
    } catch (error) {
      console.error('Error fetching data:', error); // eslint-disable-line no-console
    }
  }

  async function fetchUserData() {
    try {
      const resp = await PCore.getDataPageUtils().getPageDataAsync("D_ComplainantDetails", "root", undefined, { invalidateCache: true });
      const respArray = Array.isArray(resp) ? resp : [resp];
      const pyName = respArray[0].pyName;
      const pyNote = respArray[0].pyNote;
      setUserName(pyName);
      setOldComplaintsSvcUrl(pyNote);
    } catch (error) {
      console.error('Error fetching user data:', error); // eslint-disable-line no-console
    }
  }


  useEffect(() => {
    fetchUserData();
  }, []);

  useEffect(() => {
    fetchClaimsData();
  }, [currentLanguage]);

  return (
    <MainWrapper>
      {showPortalBanner && <NotificationBanner header={t("BANNER_HEADER")} type={NotificationBannerTypes.success}><p className="govuk-body">{t("BANNER_MESSAGE")}</p></NotificationBanner>}
      <div>
        <Heading className='govuk-heading-xl'>{t('YOUR_COMPLAINTS')}</Heading>
        {userName?.trim().length > 0 && <Heading headingLevel={2} className='govuk-heading-l'>{userName}</Heading>}
        <Heading headingLevel={2} className='govuk-heading-l govuk-!-padding-top-5'>{t('MAKE_A_COMPLAINT')}</Heading>
        <WarningText iconFallbackText={t('GDS_INFO_WARNING')} text={t('CONTACT_US_ABOUT_QUERY')} />
        <p className="govuk-body">{t("MAKE_A_COMPLAINT_DESCRIPTION")}</p>
        <p className="govuk-body">
          <Link href='https://www.gov.uk/contact-hmrc' opensInNewTab>{t('ISSUE_RESOLUTION_LINK')} {t('OPENS_IN_NEW_TAB')}</Link>.
        </p>
        <Heading headingLevel={3} className='govuk-heading-m govuk-!-padding-top-5'>{t('BEFORE_YOU_START')}</Heading>
        <p className="govuk-body">{t('YOU_WILL_NEED_THE_LAST_DATE')}</p>
        <p className="govuk-body">{t('YOU_DO_NOT_HAVE_TO_COMPLETE_YOUR_COMPLAINT')}</p>
        <p className="govuk-body">{t('HMRC_WILL_REVIEW_YOUR_COMPLAINT')}</p>
        <StartButton href='#' text={t("START_NOW")} onClick={onStart} />
        <PortalPage
          inProgressClaims={inProgressClaims}
          submittedClaims={submittedClaims}
          oldComplaintsSvcUrl={oldComplaintsSvcUrl}
          assignmentPConn={assignmentPConn}
          setShowLandingPage={setShowLandingPage}
          setDisplayBackLink={setDisplayBackLink}
        />
      </div>
    </MainWrapper>
  );
};

export default StartPage;
