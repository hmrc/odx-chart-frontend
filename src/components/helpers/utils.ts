import { REVIEW_PAGE_NAME, INS_KEY, CASE_ID_KEY, ASSIGNMENT_ID_KEY } from './constants';

export const getCurrentLanguage = () => sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toLowerCase() || 'en';

// TODO: Refactor isCSV below logic adding this code as part of lift and shift.
const COMMA_DELIMITED_FIELD = 'CSV';
export const isCSV = props => props?.name && props?.name?.includes(COMMA_DELIMITED_FIELD) && props?.value?.includes(',');

enum RefreshPageType {
  REVIEW_PAGE = 'reviewPage',
  CASE_PAGE = 'casePage',
  ASSIGNMENT_PAGE = 'assignmentPage',
  None = 'none' // no refresh page - do nothing and let app go to regular landing page
}

export const resetContainer = pConnect => {
  const context = PCore.getContainerUtils().getActiveContainerItemName(`${PCore.getConstants().APP.APP}/primary`);
  pConnect?.getContainerManager().resetContainers({
    context: 'app',
    name: 'primary',
    containerItemID: context
  });
};

export const resumeOnRefresh = async (pConnect, setShowLandingPage, setShowResolutionPage, setDisplayBackLink) => {
  const refreshPageType = getCurrentRefreshPageType();
  switch (refreshPageType) {
    case RefreshPageType.REVIEW_PAGE: {
      try {
        const pzInsKey = getCasePzInsKey();
        const container = pConnect?.getContainerName();
        const target = `${PCore.getConstants().APP.APP}/${container}`;
        resetContainer(pConnect);
        await PCore.getMashupApi().openCase(pzInsKey, target, { pageName: REVIEW_PAGE_NAME });
        setDisplayBackLink(true);
        setShowLandingPage(false);
      } catch (err) {
        console.error('Error reloading review page: ', err);
      }
      break;
    }
    case RefreshPageType.CASE_PAGE: {
      setShowResolutionPage(true);
      break;
    }
    case RefreshPageType.ASSIGNMENT_PAGE: {
      try {
        const pyAssignmentId = getAssignmentId();
        const container = pConnect?.getContainerName();
        const target = `${PCore?.getConstants().APP.APP}/${container}`;
        const openAssignmentOptions = { pageName: '', channelName: '' };
        await PCore.getMashupApi().openAssignment(pyAssignmentId, target, openAssignmentOptions);
        setShowLandingPage(false);
        // reload has happened, the assignment page is updated by PEGA now, so the existing key is stale
        onAssignmentPageExit();
      } catch (err) {
        console.error('Error reloading assignment page: ', err);
      }
      break;
    }
    case RefreshPageType.None: {
      // do nothing
      break;
    }
    default: // do nothing
  }
};

// store the keys to allow us to return to the review page on refresh
export function onReviewPageEnter(pzInsKey: string) {
  sessionStorage.setItem(INS_KEY, pzInsKey);
  sessionStorage.removeItem(CASE_ID_KEY);
  sessionStorage.removeItem(ASSIGNMENT_ID_KEY);
}

// used for conformation and kick-out screens
export function onCasePageEnter(caseID: string) {
  sessionStorage.setItem(CASE_ID_KEY, caseID);
  sessionStorage.removeItem(ASSIGNMENT_ID_KEY);
  sessionStorage.removeItem(INS_KEY);
}

// store the keys to allow us to return to the same page in the PEGA wizard on refresh
export function onAssignmentPageEnter(assignmentID: string) {
  sessionStorage.setItem(ASSIGNMENT_ID_KEY, assignmentID);
  sessionStorage.removeItem(CASE_ID_KEY);
  sessionStorage.removeItem(INS_KEY);
}

export function onReviewPageExit() {
  sessionStorage.removeItem(INS_KEY);
}

export function onCasePageExit() {
  sessionStorage.removeItem(CASE_ID_KEY);
}

export function onAssignmentPageExit() {
  sessionStorage.removeItem(ASSIGNMENT_ID_KEY);
}

// when we start on landing page we need to ensure all stale refresh keys are cleared
export function clearAllRefreshKeys() {
  sessionStorage.removeItem(INS_KEY);
  sessionStorage.removeItem(CASE_ID_KEY);
  sessionStorage.removeItem(ASSIGNMENT_ID_KEY);
}

function getCasePzInsKey() {
  return sessionStorage.getItem(INS_KEY);
}

export function getCaseId() {
  return sessionStorage.getItem(CASE_ID_KEY);
}

function getAssignmentId() {
  return sessionStorage.getItem(ASSIGNMENT_ID_KEY);
}

// check which page the user was on when they refreshed by looking at the session storage keys
function getCurrentRefreshPageType(): RefreshPageType {
  if (sessionStorage.getItem(INS_KEY)) {
    return RefreshPageType.REVIEW_PAGE;
  } else if (sessionStorage.getItem(CASE_ID_KEY)) {
    return RefreshPageType.CASE_PAGE;
  } else if (sessionStorage.getItem(ASSIGNMENT_ID_KEY)) {
    return RefreshPageType.ASSIGNMENT_PAGE;
  } else {
    return RefreshPageType.None;
  }
}
