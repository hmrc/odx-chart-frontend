/* eslint-disable import/prefer-default-export */
import { useEffect, useState } from "react";
import { AppContextValues } from "../context/AppContext";
import {
  defaultServiceStatus,
  ServiceStatusType,
} from "../components/helpers/getServiceStatus";
import { cleanupSubscriptions } from './PegaSetup/PCoreSubscriptions';
import startMashup from './PegaSetup/startMashup';
import { initialRender } from './PegaSetup/initialRender';

// One time (initialization) subscriptions and related unsubscribe
export const useStartMashup = (_AppContextValues: AppContextValues) => {
  const [showPega, setShowPega] = useState(false);
  const [showResolutionPage, setShowResolutionPage] = useState(false);
  const [serviceStatus, setServiceStatus] =
    useState<ServiceStatusType>(defaultServiceStatus);
  const [assignmentCancelled, setAssignmentCancelled] = useState(false);
  const [caseId, setCaseId] = useState("");
  const [caseStatus, setCaseStatus] = useState("");
  const [assignmentPConnect, setAssignmentPConnect] = useState(null);
  const [containerClosed, setContainerClosed] = useState(false);
  const [showLandingPage, setShowLandingPage] = useState<boolean>(true);
  const [isLoading, setIsLoading] = useState(true);
  const [rootProps, setRootProps] = useState({});

  useEffect(() => {
    document.addEventListener("SdkConstellationReady", () => {
      // start the portal
      if (!assignmentPConnect) {
        startMashup(
          {
            setShowPega,
            setShowResolutionPage,
            setCaseId,
            setCaseStatus,
            setAssignmentPConnect,
            setServiceStatus,
            setAssignmentCancelled,
            setContainerClosed,
            setIsLoading,
            setRootProps,
            setShowLandingPage
          },
          _AppContextValues
        );
      }
    });

    // Subscriptions can't be done until onPCoreReady.
    //  So we subscribe there. But unsubscribe when this
    //  component is unmounted (in function returned from this effect)

    return () => {
      document.removeEventListener("SdkConstellationReady", () => {
        // start the portal
        if (!assignmentPConnect) {
          startMashup(
            {
              setShowPega,
              setShowResolutionPage,
              setCaseId,
              setCaseStatus,
              setAssignmentPConnect,
              setServiceStatus,
              setAssignmentCancelled,
              setContainerClosed,
              setIsLoading,
              setRootProps,
              setShowLandingPage
            },
            _AppContextValues
          );
        }
      });
      cleanupSubscriptions();
    };
  }, []);

  const renderRootComponent = () => {
    initialRender(rootProps, setAssignmentPConnect, _AppContextValues);
  };

  return {
    showPega,
    setShowPega,
    showResolutionPage,
    setShowResolutionPage,
    caseId,
    serviceStatus,
    setServiceStatus,
    caseStatus,
    assignmentPConnect,
    assignmentCancelled,
    setAssignmentCancelled,
    containerClosed,
    isLoading,
    renderRootComponent,
    rootProps,
    showLandingPage,
    setShowLandingPage
  };
};
