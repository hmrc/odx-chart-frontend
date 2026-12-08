import React, { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { getSdkConfig } from "@pega/auth/lib/sdk-auth-manager";
import i18n from "../../i18n";
import ProtectedRoute from '../../components/HOC/ProtectedRoute';
import { APP_NAME } from '../../components/helpers/constants';
import ComplaintService from '../ComplaintService';
import Cookies from '../Cookies';
import Signout from '../Signout';
import AccessibilityChart from '../AccessibilityPage';

const TopLevelApp = () => {
  const [basepath, setBasepath] = useState("");
  const [i18nloaded, seti18nloaded] = useState(false);

  useEffect(() => {
    getSdkConfig()
      .then((sdkConfig) => {
        const url = new URL(sdkConfig.serverConfig.sdkContentServerUrl);
        setBasepath(url.pathname);
      })
      .catch((error) => {
        // eslint-disable-next-line no-console
        console.error("Error fetching SDK config:", error);
      });


    if (i18n.isInitialized) {
      seti18nloaded(true);
    } else {
      i18n.on("initialized", () => {
        seti18nloaded(true);
      });
    }

    return () => {
      i18n.off("initialized");
    };
  }, []);

  return !i18nloaded ? null : (
    basepath && (
      <BrowserRouter basename={basepath}>
        <Routes>
          <Route path='/' element={<Navigate to='/chart' replace />} />
          <Route
            path="/chart"
            element={<ProtectedRoute component={ComplaintService} journeyName={APP_NAME} />}
          />
          <Route
            path='/cookies'
            element={
              <Cookies />
            }
          />
          <Route
            path='/accessibility'
            element={
              <AccessibilityChart />
            }
          />
          <Route
            path="/signout"
            element={<Signout baseurl="chart" />}
          />
        </Routes>
      </BrowserRouter >
    )
  );
};

export default TopLevelApp;
