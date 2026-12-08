import { render, screen } from "@testing-library/react";
import AppFooter from "./index";
import "@testing-library/jest-dom";

// Mock GOVUKFooter to render a test id for verification
jest.mock(
  "hmrc-gds-react-components",
  () => ({
    GOVUKFooter: {
      Root: ({ children }: { children: React.ReactNode; }) => (
        <footer data-test-id="govuk-footer">{children}</footer>
      ),

      WidthContainer: ({ children }: { children: React.ReactNode; }) => <div>{children}</div>,

      Crown: () => <div>Crown</div>,

      Meta: ({ children }: { children: React.ReactNode; }) => <div>{children}</div>,

      MetaItem: ({ children }: { children: React.ReactNode; }) => <div>{children}</div>,

      InlineListHeading: ({ children }: { children: React.ReactNode; }) => <div>{children}</div>,

      InlineList: ({ children }: { children: React.ReactNode; }) => <ul>{children}</ul>,

      ListItem: ({ children }: { children: React.ReactNode; }) => <li>{children}</li>,

      Link: ({ children }: { children: React.ReactNode; }) => <a>{children}</a>,

      LicenceLogo: () => <div>LicenceLogo</div>,

      LicenceDescription: ({ children }: { children: React.ReactNode; }) => <div>{children}</div>,

      LicenceLink: ({ children }: { children: React.ReactNode; }) => <a>{children}</a>,

      CopyrightLink: ({ children }: { children: React.ReactNode; }) => <a>{children}</a>
    },

    VisuallyHidden: ({ children }: { children: React.ReactNode; }) => <span>{children}</span>
  })
);



// Mock react-i18next
jest.mock("react-i18next", () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const translations: Record<string, string> = {
        FOOTER_LISCENSE_P1: "Licensed under the",
        FOOTER_LISCENSE_LINK: "Open Government Licence",
        FOOTER_LISCENSE_P2: "v3.0",
        COPYRIGHT: "Crown copyright",
        OPENS_IN_NEW_TAB: "Opens in a new tab",
      };
      return translations[key] || key;
    },
  }),
}));

describe("AppFooter Component", () => {
  test("renders GOVUKFooter component from package", () => {
    render(<AppFooter />);
    const footerElement = screen.getByTestId("govuk-footer");
    expect(footerElement).toBeInTheDocument();
  });
});
