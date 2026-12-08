import { createContext } from 'react';

export interface AppContextValues {
  serviceParam?: string;
  serviceName?: string;
  appNameHeader?: string;
}

const AppContext = createContext<AppContextValues>({
  serviceParam: '',
  serviceName: '',
  appNameHeader: ''
});

export default AppContext;
