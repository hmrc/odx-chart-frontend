import { checkAuthAndRedirectByActionType } from 'hmrc-dxapi-components-package';
import { getServiceStatus } from '../../components/helpers/getServiceStatus';
import { AppContextValues } from '../../context/AppContext';
import { establishPCoreSubscriptions } from './PCoreSubscriptions';
import { compareSdkPCoreVersions } from "@pega/react-sdk-components/lib/components/helpers/versionHelpers";
import { getSdkComponentMap } from '@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map';
import localSdkComponentMap from '../../../sdk-local-component-map';
import { initialRender } from './initialRender';
import onAppLogout from '../../components/helpers/onAppLogout';

declare const myLoadMashup: any;
declare const PCore: any;

/*
 * This fucntion is to invoke shuttering service
 */
async function checkServiceStatus({ setServiceStatus, setIsLoading }) {
  const serviceStatusResponse = await getServiceStatus();
  setServiceStatus(serviceStatusResponse);
  setIsLoading(serviceStatusResponse.loading);
}
/*
 * kick off the application's portal that we're trying to serve up
 */
function startMashup(
  {
    setShowPega,
    setShowResolutionPage,
    setCaseId,
    setCaseStatus,
    setAssignmentPConnect,
    setServiceStatus,
    setAssignmentCancelled,
    setContainerClosed,
    setIsLoading,
    setRootProps,
    setShowLandingPage
  },
  _AppContextValues: AppContextValues
) {
  // NOTE: When loadMashup is complete, this will be called.
  PCore.onPCoreReady(async renderObj => {
    const action = await checkAuthAndRedirectByActionType();

    if (action) {
      if (action === 'AFFINITY') {
        setShowLandingPage(false);
        onAppLogout('logout_Assistant');
      }
      return;
    }

    // Check that we're seeing the PCore version we expect
    compareSdkPCoreVersions();
    establishPCoreSubscriptions({
      setShowPega,
      setShowResolutionPage,
      setCaseId,
      setCaseStatus,
      setAssignmentCancelled,
      setContainerClosed
    });

    // TODO : Consider refactoring 'en_GB' reference as this may need to be set elsewhere
    PCore.getEnvironmentInfo().setLocale(
      sessionStorage.getItem("rsdk_locale") || "en_GB",
    );

    await PCore.getLocaleUtils().loadLocaleResources(['en-GB', 'cy-GB']);
    setRootProps(renderObj);
    initialRender(renderObj, setAssignmentPConnect, _AppContextValues);
  });

  // Initialize the SdkComponentMap (local and pega-provided)
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  getSdkComponentMap(localSdkComponentMap).then((theComponentMap: any) => {
    // eslint-disable-next-line no-console
    console.log(`SdkComponentMap initialized`);
  });

  checkServiceStatus({ setServiceStatus, setIsLoading });

  // load the Mashup and handle the onPCoreEntry response that establishes the
  //  top level Pega root element (likely a RootContainer)
  // myLoadMashup comes from PEGA SDK
  myLoadMashup("pega-root", false); // this is defined in bootstrap shell that's been loaded already
}

export default startMashup;
