import { logout } from "hmrc-dxapi-components-package";
import onAppLogout from "./onAppLogout";

jest.mock("hmrc-dxapi-components-package", () => ({
  logout: jest.fn(),
}));

describe("onAppLogout", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("Given onAppLogout is called", () => {
    describe.each([
      {
        description: "auto signout",
        isAutoSignout: true,
        actionName: "logout",
        expectedApp: "CHARTODX",
      },
      {
        description: "manual signout",
        isAutoSignout: false,
        actionName: "feedback",
        expectedApp: "CHARTODX",
      },
    ])("When $description", ({ actionName, expectedApp }) => {
      it(`Then it should call logout with application=${expectedApp} and action=${actionName}`, () => {
        onAppLogout(actionName);
        expect(logout).toHaveBeenCalledWith(expectedApp, actionName);
      });
    });
  });
});
