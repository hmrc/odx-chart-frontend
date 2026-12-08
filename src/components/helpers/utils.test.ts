import { REVIEW_PAGE_NAME } from './constants';
import { resumeOnRefresh } from './utils';

jest.mock('./getServiceStatus', () => ({
  getServiceStatus: jest.fn()
}));

describe('resumeOnRefresh', () => {
  beforeEach(() => {
    sessionStorage.clear();
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('shows the resolution page for a saved case when the service is healthy', async () => {
    const setShowLandingPage = jest.fn();
    const setShowResolutionPage = jest.fn();
    const setDisplayBackLink = jest.fn();

    sessionStorage.setItem('caseID', 'CASE-123');

    await resumeOnRefresh(null, setShowLandingPage, setShowResolutionPage, setDisplayBackLink);

    expect(setShowResolutionPage).toHaveBeenCalledWith(true);
    expect(setShowLandingPage).not.toHaveBeenCalled();
    expect(setDisplayBackLink).not.toHaveBeenCalled();
  });

  it('resumes the review page without also showing the confirmation page', async () => {
    jest.useFakeTimers();

    const setShowLandingPage = jest.fn();
    const setShowResolutionPage = jest.fn();
    const setDisplayBackLink = jest.fn();
    const openCase = jest.fn().mockResolvedValue(undefined);

    sessionStorage.setItem('caseID', 'CASE-123');
    sessionStorage.setItem('pzInsKey', 'ASSIGNMENT-456');
    (globalThis as any).PCore = {
      getConstants: () => ({ APP: { APP: 'app' } }),
      getContainerUtils: () => ({
        getActiveContainerItemName: jest.fn().mockReturnValue('active-container')
      }),
      getMashupApi: () => ({ openCase })
    };

    const pConnect = {
      getContainerName: () => 'primary',
      getContainerManager: () => ({ resetContainers: jest.fn() })
    };

    await resumeOnRefresh(pConnect, setShowLandingPage, setShowResolutionPage, setDisplayBackLink);
    await jest.advanceTimersByTimeAsync(1000);

    expect(openCase).toHaveBeenCalledWith('ASSIGNMENT-456', 'app/primary', { pageName: REVIEW_PAGE_NAME });
    expect(setShowResolutionPage).not.toHaveBeenCalled();
  });
});
