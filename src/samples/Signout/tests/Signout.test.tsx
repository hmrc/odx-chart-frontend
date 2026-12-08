import { fireEvent, render, screen } from "@testing-library/react";
import 'jest-axe/extend-expect';
import { axe } from 'jest-axe';
import * as HmrcGDSReactComponents from "hmrc-gds-react-components";
import Signout from '../Signout';

jest.mock('../../../components/AppComponents/Layout/pageLayout', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>,
}));

jest.mock('../../../components/BaseComponents/MainWrapper', () => ({
  __esModule: true,
  default: ({ children }: any) => <div>{children}</div>,
}));

const signoutComponentSpy = jest.spyOn(HmrcGDSReactComponents, "SignoutComponent");

jest.mock("hmrc-gds-react-components", () => ({
  Button: ({ children }: { children: React.ReactNode; }) => <>{children}</>,
  TextInput: () => <input />,
  ErrorSummary: () => null,
  SignoutComponent: jest.fn(({ heading, buttonText, signInHandler }: any) => (
    <div data-testid="signout-component">
      <h1>{heading}</h1>
      <button type="button" data-testid="signin-button" onClick={signInHandler}>
        {buttonText}
      </button>
    </div>
  )),
  GOVUKHeader: ({ rightSlot, serviceName }: any) => (
    <header>
      <div>{serviceName?.label}</div>
      {rightSlot}
    </header>
  ),
  BackLink: ({ href, text }: any) => <a href={href}>{text}</a>,
  PhaseBanner: ({ children }: any) => <div>{children}</div>,
  PhaseBannerTypes: { beta: 'beta' },
  Signout: ({ children, onClick }: any) => <button type="button" onClick={onClick}>{children}</button>,
}));

jest.mock("hmrc-dxapi-components-package", () => ({
  initTimeout: jest.fn(),
  staySignedIn: jest.fn(),
}));

jest.mock("@pega/auth/lib/sdk-auth-manager", () => ({
  getSdkConfig: jest.fn(() => Promise.resolve({
    timeoutConfig: {
      secondsTilWarning: 10,
      secondsTilLogout: 20,
    },
  })),
}));

jest.mock("react-router", () => ({
  useLocation: () => ({ pathname: '/' }),
}));

jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));
/** **************
 * SNAPHOTS AND AXE
 *************** */

describe("Signout Snapshot", () => {
  it("matches snapshot", () => {
    const { asFragment } = render(<Signout baseurl="/" />);
    expect(asFragment()).toMatchSnapshot();
  });
});

describe("Signout Accessibility", () => {
  it("has no accessibility violations", async () => {
    const { container } = render(<Signout baseurl="/" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});


/** **************
 * ASSERTIONS
 *************** */

describe("Given Signout Component", () => {
  beforeEach(() => {
    signoutComponentSpy.mockClear();
  });

  describe("When the component is rendered", () => {
    beforeEach(() => {
      render(<Signout baseurl="/" />);
    });

    it("Then it should call SignoutComponent with correct heading", () => {
      expect(signoutComponentSpy).toHaveBeenCalled();
      const props = signoutComponentSpy.mock.calls[0][0];

      expect(props.heading).toBe("FOR_YOUR_SECURITY_WE_SIGNED_YOU_OUT");
    });
  });

  describe("When the SIGN_IN button is clicked", () => {
    let removeItem: jest.SpyInstance<void, [key: string], any>;
    beforeEach(() => {
      removeItem = jest.spyOn(Storage.prototype, "removeItem");
      render(<Signout baseurl="/test" />);
      fireEvent.click(screen.getByText("SIGN_IN"));
    });
    afterEach(() => {
      removeItem.mockRestore();
    });

    it("Then it should render the SIGN_IN button", () => {
      expect(screen.getByText("SIGN_IN")).toBeInTheDocument();
    });

    it("Then it should clear saved answers when SIGN_IN is clicked", () => {
      expect(removeItem).toHaveBeenCalledTimes(1);
      expect(removeItem).toHaveBeenCalledWith("isAnsSaved");
    });
  });
});
