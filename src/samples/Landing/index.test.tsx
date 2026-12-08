import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import StartPage from './index';
import C11nEnv from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';
import useHMRCExternalLinks from "../../components/helpers/hooks/HMRCExternalLinks";
import { mockGetSdkConfigWithBasepath } from "../../../tests/mocks/getSdkConfigMock";
import { renderHook } from '@testing-library/react-hooks';
import { act } from 'react-dom/test-utils';

// ********************
// MOCKS
// ********************
jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

// i18n mock
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        BANNER_HEADER: 'Important',
        BANNER_MESSAGE: 'We saved your progress and will store your information for 28 days',
      };
      return translations[key] || key;
    },
  }),
}));
// setPageTitle mock
jest.mock('../../components/helpers/setPageTitleHelpers', () => jest.fn());

// language utils mock
jest.mock('../../components/helpers/utils', () => ({
  getCurrentLanguage: jest.fn(() => 'en')
}));

// PortalPage mock
jest.mock('./PortalPage', () => () => <div data-test-id="portal-page">PortalPageMock</div>);

const mockGetPageDataAsync = jest.fn();

mockGetPageDataAsync
  .mockResolvedValueOnce([
    {
      InProgress: { pxResults: ['claim1', 'claim3'] },
      Submitted: { pxResults: ['claim2'] }
    }
  ])
  .mockResolvedValueOnce([
    {
      pyName: 'John Smith'
    }
  ]);

(globalThis as any).PCore = {
  getDataPageUtils: () => ({
    getPageDataAsync: mockGetPageDataAsync
  })
};

/*  ***************
* SET UP
***************  */
afterEach(() => {
  jest.clearAllMocks();
  cleanup();
});

/*  ***************
* ASSERTIONS
***************  */

describe('Given a StartPage component is used', () => {
  beforeEach(async () => {
    mockGetSdkConfigWithBasepath();
    const { result } = renderHook(() => useHMRCExternalLinks());
    await act(async () => {
      result.current.referrerURL = 'https://www.staging.tax.service.gov.uk/';
      result.current.hmrcURL = 'https://www.staging.tax.service.gov.uk/';
    });
  });

  describe('When the component mounts', () => {
    beforeEach(() => {
      render(<StartPage onStart={jest.fn()} assignmentPConn={{} as C11nEnv} />);
    });

    it('Then it fetches claims data on mount', () => {
      expect(mockGetPageDataAsync).toHaveBeenCalledWith(
        "D_MyComplaints",
        "root",
        { Language: 'en' },
        { invalidateCache: true }
      );
    });
  });

  describe('When StartPage renders text content', () => {
    beforeEach(() => {
      render(<StartPage onStart={jest.fn()} assignmentPConn={{} as C11nEnv} />);
    });

    it('Then it renders the main heading', () => {
      expect(screen.getByText('YOUR_COMPLAINTS')).toBeInTheDocument();
    });

    it('Then it renders the second heading', () => {
      expect(screen.getByText('MAKE_A_COMPLAINT')).toBeInTheDocument();
    });

    it('Then it renders the make-a-complaint description', () => {
      expect(screen.getByText('MAKE_A_COMPLAINT_DESCRIPTION')).toBeInTheDocument();
    });
  });

  describe('When PortalPage is rendered', () => {
    beforeEach(async () => {
      render(<StartPage onStart={jest.fn()} assignmentPConn={{} as C11nEnv} />);
      await waitFor(() => mockGetPageDataAsync.mock.calls.length > 0);
    });

    it('Then PortalPage receives claim data', async () => {
      expect(await screen.findByTestId('portal-page')).toBeInTheDocument();
      expect(mockGetPageDataAsync).toHaveBeenCalled();
    });
  });

  describe('When interacting with StartButton', () => {
    const mockOnStart = jest.fn();

    beforeEach(() => {
      render(<StartPage onStart={mockOnStart} assignmentPConn={{} as C11nEnv} />);
    });

    it('Then it renders the StartButton with correct text', () => {
      expect(screen.getByText('START_NOW')).toBeInTheDocument();
    });

    it('Then clicking StartButton triggers the onStart handler', () => {
      fireEvent.click(screen.getByText('START_NOW'));
      expect(mockOnStart).toHaveBeenCalled();
    });
  });

  describe('When NotificationBanner is rendered', () => {
    it('Then it renders the NotificationBanner when showPortalBanner is true', () => {
      render(
        <StartPage
          onStart={jest.fn()}
          assignmentPConn={{} as C11nEnv}
          showPortalBanner
        />
      );
      expect(screen.getByText('Important')).toBeInTheDocument();
      expect(
        screen.getByText(
          'We saved your progress and will store your information for 28 days'
        )
      ).toBeInTheDocument();
    });

    it('Then it does not render the NotificationBanner when showPortalBanner is false', () => {
      render(
        <StartPage
          onStart={jest.fn()}
          assignmentPConn={{} as C11nEnv}
          showPortalBanner={false}
        />
      );
      expect(
        screen.queryByText('We saved your progress and will store your information for 28 days')
      ).not.toBeInTheDocument();
    });
  });
});
