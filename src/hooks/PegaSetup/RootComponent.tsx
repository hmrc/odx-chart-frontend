import StoreContext from '@pega/react-sdk-components/lib/bridge/Context/StoreContext';
import createPConnectComponent from '@pega/react-sdk-components/lib/bridge/react_pconnect';
import React, { ReactElement } from 'react';

export default function RootComponent(props): ReactElement {
  const PegaConnectObj = createPConnectComponent();

  // NOTE: For Embedded mode, we add in displayOnlyFA and isMashup to our React context
  // so the values are available to any component that may need it.
  return (
    <StoreContext.Provider
      value={{
        store: PCore.getStore(),
        displayOnlyFA: true,
        isMashup: true,
        ...props.contextExtensionValues,
      }}
    >
      <PegaConnectObj {...props} />
    </StoreContext.Provider>
  );
}
