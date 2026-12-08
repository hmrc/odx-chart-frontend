import { createElement, useEffect, useState } from 'react';
import MainWrapper from '../../../BaseComponents/MainWrapper';
import createPConnectComponent from '@pega/react-sdk-components/lib/bridge/react_pconnect';
import { ConditionalWrapper } from 'hmrc-dxapi-components-package';
import { Heading } from 'hmrc-gds-react-components';
import { getCurrentLanguage } from '../../../helpers/utils';
import setPageTitle from '../../../helpers/setPageTitleHelpers';

export default function Details(props) {
  const { label, context, getPConnect } = props;

  // Using inherited config as a test to see if this is the root Details on Claim Summary, or embedded for correct wrapping
  const inheritedConfig = getPConnect()._inheritedConfig;

  const children = getPConnect()
    .getChildren()
    .map((configObject, index) =>
      createElement(createPConnectComponent(), {
        ...configObject,
        // eslint-disable-next-line react/no-array-index-key
        key: index.toString()
      })
    );

  for (const child of children) {
    const theChildPConn = child.props.getPConnect();
    theChildPConn.setInheritedProp('displayMode', 'LABELS_LEFT');
    theChildPConn.setInheritedProp('readOnly', true);
  }
  const contextName = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
  const containerName = PCore.getContainerUtils().getActiveContainerItemName(`${contextName}/workarea`) || contextName;
  const [currentLanguage, setCurrentLanguage] = useState(getCurrentLanguage());
  const isRootDetails = !Object.getOwnPropertyNames(inheritedConfig).length;
  const subscriptionKey = `rootDetailsLanguageRefresh_${containerName}`;
  useEffect(() => {
    if (isRootDetails) {
      setPageTitle();
    }
  }, [currentLanguage, isRootDetails]);
  useEffect(() => {
    if (!isRootDetails) {
      return undefined;
    }
    PCore.getPubSubUtils().subscribe(
      'languageToggleTriggered',
      ({ language }) => {
        setCurrentLanguage(language);
      },
      subscriptionKey
    );

    return () => {
      PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', subscriptionKey);
    };
  }, [isRootDetails, subscriptionKey]);
  const localizedHeading = getPConnect().getConfigProps?.()?.label ?? label;
  return (
    // Conditionally wrap in main wrapper only if we are not in a case with and open status (i.e. we are in a finished case, viewing the claim summary)
    <ConditionalWrapper
      condition={
        !PCore.getStore().getState().data[containerName].caseInfo?.status.startsWith('Open') && !Object.getOwnPropertyNames(inheritedConfig).length
      }
      wrapper={childrenForWrap => (
        <div className='govuk-width-container'>
          <MainWrapper showPageNotWorkingLink={false}>{childrenForWrap}</MainWrapper>
        </div>
      )}
      childrenToWrap={
        <>
          {localizedHeading && context && (
            <Heading headingLevel={1} className='govuk-heading-l'>
              {localizedHeading}
            </Heading>
          )}
          {children}
        </>
      }
    ></ConditionalWrapper>
  );
}
