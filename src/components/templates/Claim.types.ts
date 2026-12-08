import C11nEnv from "@pega/pcore-pconnect-typedefs/interpreter/c11n-env";

interface ClaimItemType {
  pyID: string;
  pxCreateDateTime: string;
  pxUpdateDateTime: string;
  pyStatusWork: string;
  pzInsKey: string;
  pyAssignmentID: string;
  Complaint: {
    SubmittedTime: string;
    ComplaintAboutLabel: string;
  };
}

export type CasesType = ClaimItemType[];

export interface ClaimsListProps {
  thePConn?: C11nEnv;
  cases: CasesType;
  title: string;
  rowClickAction?: "OpenCase" | "OpenAssignment";
  setShowLandingPage?: React.Dispatch<React.SetStateAction<boolean>>;
  setDisplayBackLink?: React.Dispatch<React.SetStateAction<boolean>>;
  children?: React.ReactNode;
}
