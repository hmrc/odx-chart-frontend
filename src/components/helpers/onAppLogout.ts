import { logout } from "hmrc-dxapi-components-package";

const onAppLogout = (actionName: string) => {
  const application = "CHARTODX";
  logout(application, actionName);
};

export default onAppLogout;
