import { useTranslation } from 'react-i18next';
import { CookiesPage } from 'hmrc-gds-react-components';
import PageLayout from '../../components/AppComponents/Layout/pageLayout';
import MainWrapper from '../../components/BaseComponents/MainWrapper';
import { useEffect } from 'react';
import setPageTitle from '../../components/helpers/setPageTitleHelpers';

export default function Cookies() {
  const { t, i18n } = useTranslation();
  const FIND_OUT_MORE_URL = 'https://www.tax.service.gov.uk/help/cookie-details';

  function returnToLandingPage() {
    window.location.href = '/';
  }

  useEffect(() => {
    setPageTitle();
  }, [i18n.language]);


  return (
    <PageLayout handleServiceNameClick={returnToLandingPage}>
      <MainWrapper>
        <CookiesPage
          onPreferenceSet={() => { }}
          config={[
            {
              Name: t('ESSENTIAL_COOKIES_CAPTION'),
              Description: t('ESSENTIAL_COOKIES_P1'),
              category: 'essential',
              CookieDetails: [
                { Name: 'AKA_A2', Purpose: t('COOKIE_AKA_A2_DESCRIPTION'), Expires: t('ONE_HOUR') },
                { Name: 'Deviceid', Purpose: t('COOKIE_DEVICE_ID_DESCRIPTION'), Expires: t('FOUR_HUNDRED_DAYS') },
                { Name: 'JSESSIONID', Purpose: t('COOKIE_JSESSIONID_DESCRIPTION'), Expires: t('SESSION') },
                { Name: 'PEGA-SESSION-COOKIE', Purpose: t('COOKIE_PEGA-SESSION-COOKIE_DESCRIPTION'), Expires: t('ONE_HOUR') },
                { Name: 'PEGA-SESSION-COOKIE-CORS', Purpose: t('COOKIE_PEGA-SESSION-COOKIE-CORS_DESCRIPTION'), Expires: t('ONE_HOUR') },
                { Name: 'RT', Purpose: t('COOKIE_RT_DESCRIPTION'), Expires: t('SEVEN_DAYS') },
              ],
              DescriptionHeading: t('ESSENTIAL_COOKIES')
            }
          ]}
          headingText={t('COOKIES')}
          cookiesParagraphDescription={[
            t('COOKIES_PAGE_P1'),
            t('COOKIES_PAGE_P2')
          ]}
          cookieSettingsHeading="Change your cookie settings"
          bannerMessageText="You’ve set your cookie preferences."
          columnHeaders={{
            name: t('COOKIE_NAME'),
            purpose: t('COOKIE_PURPOSE'),
            expires: t('COOKIE_EXPIRES')
          }}
        />
        <p className='govuk-body'>
          <a href={FIND_OUT_MORE_URL} className='govuk-link govuk-link--no-visited-state'>
            {t('COOKIE_FIND_OUT_MORE')}
          </a>
        </p>
      </MainWrapper>
    </ PageLayout>
  );
}
