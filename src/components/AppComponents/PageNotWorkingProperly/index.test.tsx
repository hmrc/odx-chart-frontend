import React from "react";
import PageNotWorkingProperly from ".";
import { cleanup, render, screen, act } from "@testing-library/react";
import { I18nextProvider, useTranslation } from "react-i18next";
import { renderHook } from "@testing-library/react-hooks";
import useHMRCExternalLinks from "../../helpers/hooks/HMRCExternalLinks";
import { mockGetSdkConfigWithBasepath } from "../../../../tests/mocks/getSdkConfigMock";

jest.mock("@pega/auth/lib/sdk-auth-manager", () => ({
  getSdkConfig: jest.fn(),
}));

describe("should render component PageNotWorkingProperly.", () => {
  let t;
  afterEach(cleanup);

  beforeEach(async () => {
    t = renderHook(() => useTranslation());
    mockGetSdkConfigWithBasepath();

    const { result } = renderHook(() => useHMRCExternalLinks());

    await act(async () => {
      t.result.current.i18n.changeLanguage("en");
      result.current.referrerURL = "https://www.staging.tax.service.gov.uk/";
      result.current.hmrcURL = "https://www.staging.tax.service.gov.uk/";
    });
  });

  it("should render PageNotWorkingProperly content in English.", async () => {
    render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <PageNotWorkingProperly />
      </I18nextProvider>,
    );
    expect(
      screen.getByText("Is this page not working properly? (opens in new tab)"),
    ).toBeInTheDocument();
  });

  it("should navigate to appropriate path when link is clicked.", async () => {
    render(
      <I18nextProvider i18n={t.result.current.i18n}>
        <PageNotWorkingProperly />
      </I18nextProvider>,
    );
    expect(
      screen.getByRole("link", {
        name: "Is this page not working properly? (opens in new tab)",
      }),
    ).toHaveAttribute(
      "href",
      "contact/report-technical-problem?service=CHARTODX&referrerUrl=http://localhost/",
    );
  });
});
