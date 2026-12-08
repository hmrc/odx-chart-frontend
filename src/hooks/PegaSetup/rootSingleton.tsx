// src/hooks/PegaSetup/rootSingleton.ts
import { Root, createRoot } from 'react-dom/client';

class RootSingleton {
  private static instance: Root | null = null;

  static getInstance(container: Element): Root {
    if (!RootSingleton.instance) {
      RootSingleton.instance = createRoot(container);
    }
    return RootSingleton.instance;
  }

  static clearInstance(): void {
    RootSingleton.instance = null;
  }
}

export default RootSingleton;
