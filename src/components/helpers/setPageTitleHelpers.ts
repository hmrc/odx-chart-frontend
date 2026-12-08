import i18n from 'i18next';

/*
  setPageTitle()
  sets h1 on the page as the title in following pattern
  `<<pageHeading>> - <<serviceName>> - GOV.UK`
  accepts optional param errorProperty and appends 'Error :' if there is error on page
*/

let serviceNameKey = 'MAKE_A_COMPLAINT_TO_HMRC';
let pendingTitlePoll: ReturnType<typeof setInterval> | undefined;
let pendingTitlePollAttempts = 0;
let pendingErrorProperty = false;

const MAX_TITLE_POLL_ATTEMPTS = 10;
const TITLE_POLL_INTERVAL_MS = 200;

function clearPendingTitlePoll() {
  if (pendingTitlePoll !== undefined) {
    clearInterval(pendingTitlePoll);
    pendingTitlePoll = undefined;
  }
  pendingTitlePollAttempts = 0;
}
export function resetTitlePollState() {
  clearPendingTitlePoll();
  pendingErrorProperty = false;
}
function updatePageTitle(pageHeadingText: string, errorProperty: boolean) {
  const language = sessionStorage.getItem('rsdk_locale')?.slice(0, 2).toLowerCase() || i18n.language;
  const translationOptions = { lng: language };
  const pageHeading = i18n.t(pageHeadingText, translationOptions);
  const translatedServiceName = i18n.t(serviceNameKey, translationOptions);
  const errorPrefix = errorProperty ? `${i18n.t('ERROR', translationOptions)}: ` : '';
  let fullTitle;

  if (pageHeading && translatedServiceName) {
    fullTitle = `${errorPrefix}${pageHeading} - ${translatedServiceName} - GOV.UK`;
  } else if (pageHeading) {
    fullTitle = `${errorPrefix}${pageHeading} - GOV.UK`;
  } else if (translatedServiceName) {
    fullTitle = `${translatedServiceName} - GOV.UK`;
  } else {
    fullTitle = 'GOV.UK';
  }

  if (document.title === fullTitle) return;
  document.title = fullTitle;

  const titleAlert = document.getElementById('titleAlert');
  if (titleAlert) titleAlert.innerHTML = fullTitle;
}

export default function setPageTitle(errorProperty = false) {

  const headings = document.getElementsByTagName('h1');
  const headingText = headings[0]?.innerText?.trim() || '';
  if (headings.length !== 1 || !headingText) {
    if (pendingTitlePoll === undefined) {
      pendingTitlePollAttempts = 0;
    }
    // Preserve the latest requested error state while waiting for a valid H1.
    // setPageTitle() may be called multiple times during page refresh/language
    // changes before the current poll resolves, so keep pendingErrorProperty
    // in sync with the most recent request without creating a new polling interval.
    pendingErrorProperty = errorProperty;
    if (pendingTitlePoll === undefined) {
      pendingTitlePoll = setInterval(() => {
        pendingTitlePollAttempts += 1;
        const currentHeadings = document.getElementsByTagName('h1');
        const currentHeadingText = currentHeadings[0]?.innerText?.trim() || '';

        if (currentHeadings.length === 1 && currentHeadingText) {
          clearPendingTitlePoll();
          updatePageTitle(currentHeadingText, pendingErrorProperty);
        } else if (pendingTitlePollAttempts >= MAX_TITLE_POLL_ATTEMPTS) {
          clearPendingTitlePoll();
        }
      }, TITLE_POLL_INTERVAL_MS);
    }

    return;
  }

  clearPendingTitlePoll();
  updatePageTitle(headingText, errorProperty);
}

function registerServiceName(name) {
  serviceNameKey = name;
}
export { registerServiceName };
