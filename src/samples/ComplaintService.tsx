import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ParsedHTML } from "hmrc-dxapi-components-package";
import LoadingWrapper from "../components/helpers/LoadingSpinner/LoadingWrapper";
import ServiceFallbackPageWrapper from "../components/AppComponents/ServiceFallbackPageWrapper";
import { useStartMashup } from "../hooks/PegaSetup";
import StartPage from "./Landing";
import PageLayout from '../components/AppComponents/Layout/pageLayout';
import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { SummaryPage } from 'hmrc-gds-react-components';
import setPageTitle from "../components/helpers/setPageTitleHelpers";
import { getCurrentLanguage, clearAllRefreshKeys, onCasePageEnter, resumeOnRefresh, getCaseId } from '../components/helpers/utils';
import MainWrapper from '../components/BaseComponents/MainWrapper';
import onAppLogout from '../components/helpers/onAppLogout';
import { getServiceStatus } from '../components/helpers/getServiceStatus';


export default function ComplaintService() {
  const [pCoreReady, setPCoreReady] = useState(false);
  const [pageContentReady, setPageContentReady] = useState(false);
  const [showPortalBanner, setShowPortalBanner] = useState(false);
  const [pConnect, setPconnect] = useState(null);
  const [displayBackLink, setDisplayBackLink] = useState(false);
  const summaryPageRef = useRef<HTMLDivElement>(null);
  const [currentDisplay, setCurrentDisplay] = useState<
    | "pegapage"
    | "resolutionpage"
    | "loading"
    | "landingpage"
  >("pegapage");
  const [summaryPageContent, setSummaryPageContent] = useState<any>({
    content: null,
    title: null,
    banner: null
  });

  const { t } = useTranslation();
  const currentLang = getCurrentLanguage();

  // Service name and header to be updated as per the service
  const serviceNameAndHeader = "ServiceName";
  // Create Case API name to be updated as per the service
  const createCaseApi = "HMRC-CHARTODX-Work-Complaint";

  /* -------------------- Mashup Setup --------------------
  Update useStartMashup arguments as needed for your application from pegasetup.tsx file */

  const {
    showPega,
    setShowPega,
    serviceStatus,
    showResolutionPage,
    setShowResolutionPage,
    assignmentCancelled,
    setAssignmentCancelled,
    assignmentPConnect,
    containerClosed,
    isLoading,
    renderRootComponent,
    rootProps,
    caseId,
    setServiceStatus,
    setShowLandingPage,
    showLandingPage
  } = useStartMashup({
    serviceName: serviceNameAndHeader,
    appNameHeader: serviceNameAndHeader
  });

  // Function to force re-render the pega Root component
  const forceRefreshRootComponent = () => {
    renderRootComponent();
  };
  useEffect(() => {
    if (Object.keys(rootProps).length) {
      PCore.getPubSubUtils().subscribe(
        "forceRefreshRootComponent",
        forceRefreshRootComponent,
        "forceRefreshRootComponent",
      );
    }
    return () => {
      PCore?.getPubSubUtils().unsubscribe(
        "forceRefreshRootComponent",
        "forceRefreshRootComponent",
      );
    };
  }, [rootProps]);

  function createCase() {
    setShowPega(true);

    const startingFields = {
      NotificationLanguage: sessionStorage.getItem('rsdk_locale')?.slice(0, 2) || 'en'
    };

    PCore.getMashupApi().createCase(
      createCaseApi,
      PCore.getConstants().APP.APP,
      {
        startingFields
      }
    );
  }

  useEffect(() => {
    if (assignmentPConnect) {
      setPconnect(assignmentPConnect);
    }
  }, [assignmentPConnect]);

  function closeContainer() {
    const activeContainerItemContext = PCore.getContainerUtils().getActiveContainerItemContext('app/primary');
    if (activeContainerItemContext) {
      PCore.getContainerUtils().closeContainerItem(
        activeContainerItemContext,
        { skipDirtyCheck: true }
      );
    }
  }

  function returnedToPortal(showBanner = false) {
    clearAllRefreshKeys();
    closeContainer();
    setShowPega(false);
    setCurrentDisplay('landingpage');
    setShowLandingPage(true);
    setShowPortalBanner(showBanner);
    setAssignmentCancelled(false);
    setSummaryPageContent({
      content: null,
      title: null,
      banner: null
    });
    setShowResolutionPage(false);
  }

  useEffect(() => {
    if (assignmentCancelled) {
      // user clicked save and come back later link
      const showBanner = true;
      returnedToPortal(showBanner);
    }
  }, [assignmentCancelled]);

  /*  -------------------- Landing Page Start Button --------------------
    Function to handle start button click on landing page
    Create case and show pega page on click of start button
   Update this function as per landing page requirment */

  const handleCaseStart = (e) => {
    e.preventDefault();
    setShowLandingPage(false);
    createCase();
  };

  /* This below useeffect is to Handles routing for static pages (landing, resolution, service not available)
   This can be handled through react routing later once below spike is done
   Reason - Need a spike to check how Pcore,translation, header,Footer can be handled in Parent component */

  useEffect(() => {
    if (isLoading) {
      setCurrentDisplay("loading");
      return;
    }
    if (
      showLandingPage &&
      pCoreReady &&
      !showResolutionPage &&
      serviceStatus.isServiceHealthy
    ) {
      setCurrentDisplay("landingpage");
      // even though we are setting currentDispaly as landingpage we could be on a assignment page so we don't clear the refresh keys.
    } else if (showPega) {
      setCurrentDisplay("pegapage");
    } else {
      setCurrentDisplay("loading");
    }
    if (!showPega && !showResolutionPage) {
      setPageTitle();
    }
  }, [
    showResolutionPage,
    showPega,
    pCoreReady,
    containerClosed,
    isLoading,
    serviceStatus.isServiceHealthy,
  ]);

  // Assignment pages manage their own title updates after refresh.
  // showPega is a guard only to prevent duplicate NVDA announcements.
  useEffect(() => {
    if (showPega) {
      return;
    }

    // The summary content is replaced separately from the i18n language change.
    // Wait until the translated summary has rendered before deriving its title.
    if (
      showResolutionPage &&
      summaryPageContent?.Language?.toLowerCase() !== currentLang
    ) {
      return;
    }

    setPageTitle();
  }, [currentLang, assignmentCancelled, showResolutionPage, summaryPageContent]);

  useEffect(() => {
    const handleRefresh = async () => {
      if (pCoreReady) {
        const serviceStatusResponse = await getServiceStatus();
        if (!serviceStatusResponse.isServiceHealthy) {
          setServiceStatus(serviceStatusResponse);
          setPageContentReady(true);
        } else {
          await resumeOnRefresh(pConnect, setShowLandingPage, setShowResolutionPage, setDisplayBackLink);
          setPageContentReady(true);
        }
      };
    };
    handleRefresh();
  }, [pCoreReady, pConnect]);

  useEffect(() => {
    if (showResolutionPage) {
      const pyCaseId = caseId || getCaseId();
      if (pyCaseId) {
        onCasePageEnter(pyCaseId);
        getSdkConfig().then(config => {
          PCore.getRestClient()
            .invokeCustomRestApi(
              `${config.serverConfig.infinityRestServerUrl}/api/application/v2/cases/${pyCaseId}?pageName=SubmissionSummary`,
              {
                method: 'GET',
                body: {},
                headers: {},
                withoutDefaultHeaders: false
              },
              ''
            )
            .then((response: any) => {
              PCore.getPubSubUtils().unsubscribe(
                'languageToggleTriggered',
                'summarypageLanguageChange'
              );
              const summaryData: any[] =
                response?.data.data.caseInfo.content.ScreenContent.LocalisedContent || [];
              const currentLangUpper = getCurrentLanguage().toLocaleUpperCase();
              setSummaryPageContent(summaryData.find(data => data.Language === currentLangUpper));

              PCore.getPubSubUtils().subscribe(
                'languageToggleTriggered',
                ({ language }) => {
                  setSummaryPageContent(
                    summaryData.find(data => data.Language === language.toUpperCase())
                  );
                },
                'summarypageLanguageChange'
              );
            });
        });
      }
    }
  }, [showResolutionPage, caseId]);

  /* -------------------- PCore Ready Event --------------------
         Handles PCore initialization and subscriptions */

  useEffect(() => {
    document.addEventListener("SdkConstellationReady", () => {
      PCore.onPCoreReady(() => {
        if (!pCoreReady) {
          setPCoreReady(true);
          PCore.getPubSubUtils().subscribe(
            PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS
              .CLOSE_CONTAINER_ITEM,
            () => {
              setShowPega(false);
            },
            "showStartPageOnCloseContainerItem",
          );
        }
      });
      PCore?.getPubSubUtils().subscribe(
        'CUSTOM_EVENT_BACK',
        () => {
          returnedToPortal(false);
        },
        'CUSTOM_EVENT_BACK'
      );
    });

    return () => {
      PCore?.getPubSubUtils().unsubscribe(
        "CustomAssignmentFinished",
        "CustomAssignmentFinished",
      );
      PCore.getPubSubUtils().unsubscribe(
        PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS
          .CLOSE_CONTAINER_ITEM,
        "showStartPageOnCloseContainerItem",
      );
      PCore.getPubSubUtils().unsubscribe('CUSTOM_EVENT_BACK', 'CUSTOM_EVENT_BACK');
    };
  }, []);

  function returnToLandingPage(e?) {
    e?.preventDefault();
    returnedToPortal();
    setDisplayBackLink(false);
  }

  const handleSignout = () => {
    onAppLogout('feedback');
  };

  useEffect(() => {
    function handleClick(e) {
      const targetId = e.target.id;
      if (targetId === 'homepage') {
        e.preventDefault();
        returnedToPortal();
      }
    }

    const currentSummaryPageRef = summaryPageRef.current;
    if (currentSummaryPageRef) {
      currentSummaryPageRef.addEventListener('click', handleClick);
    }
    return () => {
      if (currentSummaryPageRef) {
        currentSummaryPageRef.removeEventListener('click', handleClick);
      }
    };
  }, [summaryPageContent]);

  return (
    <PageLayout backLink={displayBackLink} handleBackClick={returnToLandingPage} handleServiceNameClick={returnToLandingPage} handleSignout={handleSignout} pCoreReady={pCoreReady}>
      <div id="pega-part-of-page">
        <div id="pega-root"></div>
      </div>
      <LoadingWrapper
        pageIsLoading={!pageContentReady}
        spinnerProps={{
          bottomText: t("LOADING"),
          size: "30px",
          label: t("LOADING"),
        }}
      >
        {pCoreReady && (
          <ServiceFallbackPageWrapper serviceStatus={serviceStatus}>
            <>
              {/* Landing Page */}
              {currentDisplay === "landingpage" && showLandingPage &&
                (
                  <StartPage
                    assignmentPConn={pConnect}
                    onStart={(e) => {
                      handleCaseStart(e);
                    }}
                    setShowLandingPage={setShowLandingPage}
                    showPortalBanner={showPortalBanner}
                    setDisplayBackLink={setDisplayBackLink}
                  />
                )}
              {showResolutionPage && (
                <MainWrapper>
                  <div ref={summaryPageRef}>
                    <SummaryPage
                      bannerTitle={<ParsedHTML htmlString={summaryPageContent?.Banner} />}
                      title={summaryPageContent?.Title}
                    >
                      <ParsedHTML htmlString={summaryPageContent?.Content} />
                    </SummaryPage>
                  </div>
                </MainWrapper>
              )}
            </>
          </ServiceFallbackPageWrapper>
        )}
      </LoadingWrapper>
    </PageLayout>
  );
}
