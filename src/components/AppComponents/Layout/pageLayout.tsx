import {
  BackLink,
  PhaseBanner,
  Link,
  ServiceNavigation,
  HMRCHeader,
  PageTemplate,
} from "hmrc-gds-react-components";
import AppFooter from '../AppFooter';
import LanguageToggle from '../LanguageToggle';
import TimeoutPopup from '../TimeoutPopup';
import { initTimeout, staySignedIn } from 'hmrc-dxapi-components-package';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import onAppLogout from '../../helpers/onAppLogout';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import useHMRCExternalLinks from '../../helpers/hooks/HMRCExternalLinks';

const PageLayout: React.FC<{
  backLink?: boolean;
  handleBackClick?: React.MouseEventHandler;
  handleServiceNameClick: () => void;
  handleSignout?: () => void;
  children: React.ReactNode;
  pCoreReady?: boolean;
}> = ({ backLink, handleBackClick, handleServiceNameClick, handleSignout, children, pCoreReady }) => {
  const [showTimeoutModal, setShowTimeoutModal] = useState(false);
  /* To handle session timeout modal popup display */
  const { t } = useTranslation();
  const urlSkipContent = `${window.location.pathname}#main-content`;
  const { hmrcURL } = useHMRCExternalLinks();

  useEffect(() => {
    (async () => {
      try {
        const sdkConfig = await getSdkConfig();

        if (sdkConfig && handleSignout) {
          initTimeout(
            sdkConfig.timeoutConfig.secondsTilWarning,
            sdkConfig.timeoutConfig.secondsTilLogout,
            setShowTimeoutModal,
            () => onAppLogout('logout')
          );
        }
      } catch (error) {

        console.error("Error fetching SDK config:", error);
      }
    })();
  }, []);

  useEffect(() => {
    if (!pCoreReady) return;

    const cleanupStoreSubscription = PCore.getStore().subscribe(() => {
      staySignedIn(setShowTimeoutModal);
    });

    return () => {
      cleanupStoreSubscription();
    };

  }, [pCoreReady]);

  return (
    <PageTemplate.Root>
      <TimeoutPopup
        isOpen={showTimeoutModal}
        staySignedinHandler={() => {
          staySignedIn(setShowTimeoutModal);
        }}
        signoutHandler={() => onAppLogout('feedback')}
        autoSignoutHandler={() => onAppLogout('logout')}
      />
      <PageTemplate.SkipLink href={urlSkipContent}>
        {t("SKIP_TO_MAIN_CONTENT")}
      </PageTemplate.SkipLink>

      <PageTemplate.Header>
        <HMRCHeader.Root>
          <HMRCHeader.WidthContainer>
            <HMRCHeader.LogoContainer>
              <HMRCHeader.LogoLink href='https://www.gov.uk/'>
                <HMRCHeader.LogoImage />
              </HMRCHeader.LogoLink>
            </HMRCHeader.LogoContainer>

            {handleSignout && (
              <HMRCHeader.SignoutNav>
                <HMRCHeader.SignoutLink
                  href="#"
                  onClick={(e: React.MouseEvent) => {
                    e.preventDefault();
                    handleSignout();
                  }}>
                  {t("SIGN_OUT")}
                </HMRCHeader.SignoutLink>
              </HMRCHeader.SignoutNav>
            )}
          </HMRCHeader.WidthContainer>

        </HMRCHeader.Root>
        <ServiceNavigation.Root aria-label={t("SERVICE_INFORMATION")}>
          <ServiceNavigation.WidthContainer inline>
            <ServiceNavigation.Container>
              <ServiceNavigation.Name>
                <ServiceNavigation.Link href='#' onClick={handleServiceNameClick}>{t("MAKE_A_COMPLAINT_TO_HMRC")}</ServiceNavigation.Link>
              </ServiceNavigation.Name>
            </ServiceNavigation.Container>
            <LanguageToggle />
          </ServiceNavigation.WidthContainer>
        </ServiceNavigation.Root>
        <PhaseBanner.Root>
          <PhaseBanner.Tag>
            Beta
          </PhaseBanner.Tag>
          <PhaseBanner.Text>
            {t('PHASE_BANNER.NEW_SERVICE')} {t('PHASE_BANNER.BANNER_FEEDBACK_1')} {' '}

            <Link className='govuk-link'
              opensInNewTab
              href={`${hmrcURL}contact/beta-feedback?service=CHARTODX&referrerUrl=${window.location}`}>
              {t('PHASE_BANNER.BANNER_FEEDBACK_LINK')} {t('OPENS_IN_NEW_TAB')}
            </Link>
            .
          </PhaseBanner.Text>
        </PhaseBanner.Root>
      </PageTemplate.Header>

      <PageTemplate.WidthContainer>
        {backLink && <BackLink href="#" handleBackLink={handleBackClick} text={t('BACK')} />}
        {/* PageTemplate.Main included in MainWrapper */}
        {children}
      </PageTemplate.WidthContainer>

      <PageTemplate.Footer>
        <AppFooter />
      </PageTemplate.Footer>
    </PageTemplate.Root>);
};

export default PageLayout;
