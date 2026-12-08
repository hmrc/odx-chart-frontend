/* eslint-disable import/prefer-default-export */
import AppContext, { AppContextValues } from '../../context/AppContext';
import { PageTitleProvider } from 'hmrc-dxapi-components-package';
import { SERVICE_NAME } from '../../components/helpers/constants';
import RootComponent from './RootComponent';
import RootSingleton from './rootSingleton';

/* *
 * Callback from onPCoreReady that's called once the top-level render object
 * is ready to be rendered
 * @param inRenderObj the initial, top-level PConnect object to render
 */
export function initialRender(
  inRenderObj,
  setAssignmentPConnect,
  _AppContextValues: AppContextValues,
) {
  // loadMashup does its own thing so we don't need to do much/anything here
  // modified from react_root.js render
  const {
    props,
    domContainerID = null,
    componentName,
    styleSheetTarget,
  } = inRenderObj;

  const thePConn = props.getPConnect();
  setAssignmentPConnect(thePConn);
  // PM!! setPConn(thePConn);

  const target: any = document.getElementById(domContainerID);

  // Initial render of component passed in (which should be a RootContainer)
  try {
    const root = RootSingleton.getInstance(target);
    root.render(
      <PageTitleProvider serviceNameValue={SERVICE_NAME}>
        <AppContext.Provider value={_AppContextValues}>
          <RootComponent
            {...props}
            displayName={componentName}
            styleSheetTarget={styleSheetTarget}
            contextExtensionValues={{ setAssignmentPConnect }}
          />
        </AppContext.Provider>
      </PageTitleProvider>
    );
  } catch {
    // eslint-disable-next-line no-console
    console.log("Error - Pega root element not found", target);
  }
}
