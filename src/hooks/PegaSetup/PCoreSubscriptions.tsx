import { getSdkConfig } from '@pega/auth/lib/sdk-auth-manager';
import { checkStatus } from 'hmrc-dxapi-components-package';

export function establishPCoreSubscriptions({
  setShowPega, setShowResolutionPage, setCaseId, setCaseStatus, setAssignmentCancelled, setContainerClosed,
}) {
  /* ********************************************
   * Registers close active container on end of assignment processing
   ********************************************* */
  function showResolutionScreen() {
    // PM!! getClaimsCaseID();
    const context = PCore.getContainerUtils().getActiveContainerItemName(
      `${PCore.getConstants().APP.APP}/primary`
    );
    const status = PCore.getStoreValue(".status", "caseInfo", context);
    const id = PCore.getStoreValue(".ID", "caseInfo", context);
    setCaseStatus(status);
    setCaseId(id);
    PCore.getContainerUtils().closeContainerItem(
      PCore.getContainerUtils().getActiveContainerItemContext("app/primary"),
      { skipDirtyCheck: true }
    );
    setShowResolutionPage(true);
  }


  async function customAssignmentFinished() {
    const sdkConfig = await getSdkConfig();
    setContainerClosed(false);
    const unsubscribe = PCore.getStore().subscribe(() => {
      if (sdkConfig.showResolutionStatuses?.includes(checkStatus())) {
        unsubscribe();
        showResolutionScreen();
      }
    });
  }

  PCore.getPubSubUtils().subscribe(
    "assignmentFinished",
    customAssignmentFinished,
    "handleServiceNotAvailableOnAssignmentFinished"
  );

  PCore.getPubSubUtils().subscribe(
    "CustomAssignmentFinished",
    customAssignmentFinished,
    "CustomAssignmentFinished"
  );

  /* ********************************
   * On Cancel event, ?
   ******************************** */
  PCore.getPubSubUtils().subscribe(
    PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL,
    () => {
      setAssignmentCancelled(true);
    },
    "cancelAssignment"
  );

  /* ********************************
   * On close container event, ?
   ******************************** */
  PCore.getPubSubUtils().subscribe(
    PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM,
    () => {
      setShowResolutionPage(false);
      setContainerClosed(true);
    },
    "closeContainer"
  );

  /* ********************************
   * On assignment opened, toggle show pega
   ******************************** */
  PCore.getPubSubUtils().subscribe(
    PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_OPENED,
    () => {
      setShowPega(true);
      setTimeout(() => {
        PCore.getPubSubUtils().publish("callLocalActionSilently", {});
      }, 1000);
    },
    "showPegaWhenAssignmentOpened"
  );

  /* ********************************
   * On case created, toggle show pega
   ******************************** */
  PCore.getPubSubUtils().subscribe(
    PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_CREATED,
    () => {
      setShowPega(true);
    },
    "showPegaWhenCaseCreated"
  );

  PCore.getPubSubUtils().subscribe(
    PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED,
    () => {
      setAssignmentCancelled(true);
    },
    "savedCase"
  );

  PCore.getPubSubUtils().subscribe(
    PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_OPENED,
    () => {
      setShowPega(true);
    },
    "continueCase"
  );
}

export function cleanupSubscriptions() {
  if (typeof PCore !== "undefined") {
    PCore.getPubSubUtils().unsubscribe("assignmentFinished", "handleServiceNotAvailableOnAssignmentFinished");
    PCore?.getPubSubUtils().unsubscribe("CustomAssignmentFinished", "CustomAssignmentFinished");
    PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.EVENT_CANCEL, "cancelAssignment");
    PCore?.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CONTAINER_EVENTS.CLOSE_CONTAINER_ITEM, "closeContainer");
    PCore.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.ASSIGNMENT_OPENED, "showPegaWhenAssignmentOpened");
    PCore.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_CREATED, "showPegaWhenCaseCreated");
    PCore.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED, "savedCase");
    PCore.getPubSubUtils().unsubscribe(PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CASE_OPENED, "continueCase");
  }
};
