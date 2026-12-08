import { ReactElement } from "react";
import ServiceFallbackPages from "../ServiceFallbackPages";

interface ServiceStatusType {
  isServiceHealthy: boolean;
  shuttered: boolean;
  outage: boolean;
  time: string | undefined;
  date: string | undefined;
  time_cy: string | undefined;
  date_cy: string | undefined;
}

interface ServiceFallbackPageWrapperProps {
  serviceStatus: ServiceStatusType;
  children: ReactElement;
}

function ServiceFallbackPageWrapper({
  serviceStatus,
  children,
}: ServiceFallbackPageWrapperProps) {
  const fallbackServiceStatus = {
    ...serviceStatus,
    time: serviceStatus.time ?? "",
    date: serviceStatus.date ?? "",
    time_cy: serviceStatus.time_cy ?? "",
    date_cy: serviceStatus.date_cy ?? "",
  };

  return serviceStatus?.outage || serviceStatus?.shuttered ? (
    <ServiceFallbackPages serviceStatus={fallbackServiceStatus} />
  ) : (
    <>
      {children}
    </>
  );
}
export default ServiceFallbackPageWrapper;
