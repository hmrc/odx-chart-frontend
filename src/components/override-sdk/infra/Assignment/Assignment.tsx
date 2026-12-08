import { useState, useEffect, MouseEvent } from "react";
import PropTypes from "prop-types";
import scrollToTop from '../../../helpers/scrollToTop';
import removeRedundantString from "../../../helpers/removeRedundantString";
import {
  getCurrentLanguage,
} from "../../../helpers/utils";
import { BackLink, ErrorSummary } from "hmrc-gds-react-components";
import {
  DateErrorFormatter,
  DateErrorTargetFields,
  fieldIdFormatter,
} from "hmrc-dxapi-components-package";
import { SdkComponentMap } from "@pega/react-sdk-components/lib/bridge/helpers/sdk_component_map";
import { ErrorMsgContext, Errors } from "../../../../context/FormContext";
import dayjs from "dayjs";
import useIsOnlyField from "../../../../hooks/useOnlyField";
import ServiceFallbackPageWrapper from "../../../AppComponents/ServiceFallbackPageWrapper";
import {
  defaultServiceStatus,
  getServiceStatus,
  ServiceStatusType,
} from "../../../helpers/getServiceStatus";
import { useTranslation } from "react-i18next";
import MainWrapper from '../../../BaseComponents/MainWrapper';
import setPageTitle from "../../../helpers/setPageTitleHelpers";
import { onAssignmentPageEnter, onAssignmentPageExit } from '../../../helpers/utils';

declare const PCore: any;
export default function Assignment(props) {
  const { getPConnect, children, itemKey, isCreateStage } = props;
  const thePConn = getPConnect();
  const [arSecondaryButtons, setArSecondaryButtons] = useState([]);
  const [actionButtons, setActionButtons] = useState<any>({});

  const AssignmentCard = SdkComponentMap.getLocalComponentMap().AssignmentCard
    ? SdkComponentMap.getLocalComponentMap().AssignmentCard
    : SdkComponentMap.getPegaProvidedComponentMap().AssignmentCard;

  const actionsAPI = thePConn.getActionsApi();
  const localizedVal = PCore.getLocaleUtils().getLocaleValue;
  const localeCategory = "Assignment";
  const localeReference =
    `${getPConnect().getCaseInfo().getClassName()}!CASE!${getPConnect().getCaseInfo().getName()}`.toUpperCase();

  // store off bound functions to above pointers
  const finishAssignment = actionsAPI.finishAssignment.bind(actionsAPI);
  const navigateToStep = actionsAPI.navigateToStep.bind(actionsAPI);
  const cancelAssignment = actionsAPI.cancelAssignment.bind(actionsAPI);
  const saveAssignment = actionsAPI.saveAssignment?.bind(actionsAPI);
  const cancelCreateStageAssignment =
    actionsAPI.cancelCreateStageAssignment.bind(actionsAPI);
  const [errorMessages, setErrorMessages] = useState<Errors[]>([]);
  const [serviceStatus, setServiceStatus] =
    useState<ServiceStatusType>(defaultServiceStatus);
  const [hasAutoCompleteError, setHasAutoCompleteError] = useState("");
  const [header, setHeader] = useState("");
  const isOnlyFieldDetails = useIsOnlyField(null, children); // .isOnlyField;
  let lang = getCurrentLanguage();
  const [selectedLang, setSelectedLang] = useState(lang);

  const context = getPConnect().getContextName();

  const { t } = useTranslation();

  const callLocalActionSilently = async () => {
    const {
      invokeRestApi,
      invokeCustomRestApi,
      getCancelTokenSource,
      isRequestCanceled,
    } = PCore.getRestClient();
    const cancelTokenSource = getCancelTokenSource();
    lang = getCurrentLanguage();
    const LOCAL_ACTION_NAME =
      lang === "en" ? "SwitchLanguageToEnglish" : "SwitchLanguageToWelsh";


    const caseID = thePConn.getCaseInfo()?.getKey();
    const actionContext = thePConn.getContextName();

    try {
      const response = await invokeRestApi("caseWideActions", {
        queryPayload: {
          caseID,
          actionID: LOCAL_ACTION_NAME,
        },
        // passing cancel token so that we can cancel the request using cancelTokenSource
        cancelTokenSource: cancelTokenSource.token,
      });
      // get etag
      let updatedEtag = response.headers.etag;

      const response2 = await invokeCustomRestApi(
        `/api/application/v2/cases/${caseID}/actions/${LOCAL_ACTION_NAME}?excludeAdditionalActions=true&viewType=form`,
        {
          method: "PATCH",
          headers: {
            "if-match": updatedEtag,
          },
        },
        actionContext,
      );
      // get etag
      updatedEtag = response2.headers.etag;

      // update the etag in the case context
      PCore.getContainerUtils().updateCaseContextEtag(
        actionContext,
        updatedEtag,
      );
    } catch (error) {
      // handle error
      if (isRequestCanceled(error)) {
        cancelTokenSource.cancel();
      }
    }
  };

  async function refreshView() {
    // this will refresh the case view and load all required translations
    try {
      await callLocalActionSilently();
      await thePConn
        .getActionsApi()
        .refreshCaseView(
          thePConn.getCaseInfo()?.getKey(),
          "",
          thePConn.getPageReference(),
          {
            autoDetectRefresh: true,
          },
        );

      // emit this event to reload the react component forcefully
      PCore.getPubSubUtils().publish("forceRefreshRootComponent");
    } catch (error) {

      console.error("Error in refreshView: ", error);
    }
  }

  useEffect(() => {
    const hasErrors = (errorMessages?.length ?? 0) > 0;
    const updateErrorTimeOut = setTimeout(() => {
      setPageTitle(hasErrors);
    }, 500);
    if (hasErrors) {
      document.getElementById('error-summary')?.focus();
    }
    return () => {
      clearTimeout(updateErrorTimeOut);
    };
  }, [errorMessages]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      // Perform actions before the component unloads
      sessionStorage.setItem("isAutocompleteRendered", "false");

      if (sessionStorage.getItem("assignmentID") === "disableRefresh") {
        onAssignmentPageExit();
      } else {
        const assignmentID = thePConn.getCaseInfo().getAssignmentID();
        onAssignmentPageEnter(assignmentID);
      }

      PCore.getContainerUtils().closeContainerItem(
        PCore.getContainerUtils().getActiveContainerItemContext("app/primary"),
        { skipDirtyCheck: true },
      );

      PCore.getPubSubUtils().unsubscribe(
        "autoCompleteFieldPresent",
        (errorMessage) => {
          setHasAutoCompleteError(errorMessage);
        },
      );
    };
    window.addEventListener("beforeunload", handleBeforeUnload);

    PCore?.getPubSubUtils().subscribe(
      "CUSTOM_EVENT_CYA_CHANGE_INITIATED",
      async (responseCallback) => {
        const serviceStatusResponse = await getServiceStatus();
        responseCallback.resolve(serviceStatusResponse.isServiceHealthy);
        if (!serviceStatusResponse.isServiceHealthy) {
          setServiceStatus(serviceStatusResponse);
        }
        scrollToTop();
      },
      "CUSTOM_EVENT_CYA_CHANGE_INITIATED",
    );

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      PCore.getPubSubUtils().unsubscribe(
        "CUSTOM_EVENT_CYA_CHANGE_INITIATED",
        "CUSTOM_EVENT_CYA_CHANGE_INITIATED",
      );
    };
  }, []);

  let containerName;

  const caseInfo = thePConn.getDataObject().caseInfo;

  if (caseInfo?.assignments?.length > 0) {
    containerName = caseInfo.assignments[0].name;
  }

  const headerLocaleLocation = PCore.getStoreValue('localeReference', '', 'app');

  useEffect(() => {
    if (children && children?.length > 0) {
      const oWorkItem = children[0].props.getPConnect();
      const oWorkData = oWorkItem.getDataObject();
      const oData = thePConn.getDataObject();

      if (oWorkData?.caseInfo && oWorkData.caseInfo.assignments !== null) {
        const oCaseInfo = oData.caseInfo;

        if (oCaseInfo && oCaseInfo.actionButtons) {
          setActionButtons(oCaseInfo.actionButtons);
        }
      }
    }
  }, [children]);

  function checkErrorMessages() {
    const errorStateProps: Errors[] = [];
    const formFields = PCore.getContextTreeManager().getFieldsList(context);

    if (formFields) {
      for (const [, value] of formFields) {
        const {
          propertyName,
          pageReference,
          componentName: type,
          label,
          index: displayOrder,
        } = value.props ?? {};

        const errorMessagesList = PCore.getMessageManager().getMessages({
          property: propertyName,
          pageReference,
          context,
          type: 'error',
        });


        let sourceMessage = '';
        let validateMessage = '';
        if (Array.isArray(errorMessagesList) && errorMessagesList.length > 0) {
          sourceMessage = errorMessagesList.map(error => removeRedundantString(error.message)).join('. ');
          validateMessage = localizedVal(sourceMessage, 'Messages');
        }


        if (!validateMessage) continue;

        const formattedPropertyName = propertyName.includes(".")
          ? propertyName.split(".").pop()
          : null;

        const formattedPageReference = pageReference.includes(".")
          ? pageReference.split(".").pop()
          : null;

        let fieldId = formattedPropertyName;

        const generateFieldId = (dateInput) =>
          formattedPageReference
            ? `${formattedPageReference}-${formattedPropertyName}-${dateInput}`
            : `${formattedPropertyName}-${dateInput}`;
        if (type === "Date") {
          const DateErrorTargetFieldId = DateErrorTargetFields(validateMessage);
          fieldId = generateFieldId("day");
          if (DateErrorTargetFieldId.includes("month")) {
            fieldId = generateFieldId("month");
          } else if (DateErrorTargetFieldId.includes("year")) {
            fieldId = generateFieldId("year");
          }
          validateMessage = DateErrorFormatter(validateMessage, label);
        } else if (
          type === "TextInput" &&
          ["Day", "Month", "Year"].includes(fieldId)
        ) {
          // Check for Extended Date Component TextInput only
          fieldId = `${formattedPageReference}-${formattedPropertyName}`;
        } else if (
          ["TextInput", "RadioButtons", "Checkbox", "AutoComplete"].includes(type)
        ) {
          fieldId = fieldIdFormatter(`${pageReference}${propertyName}`);

        } else if (type === 'Attachment') {
          errorMessagesList.forEach((error) => {
            let fileId = fieldId;
            let message = error.message;

            if (error.message.includes('|')) {
              const errorSegments = error.message.split('|').map(item => item.trim());
              fileId = `${errorSegments[0]}-error`;
              message = errorSegments[1];
            }

            errorStateProps.push({
              message: {
                message: localizedVal(removeRedundantString(message), 'Messages'),
                pageReference,
                fieldId: fileId,
                propertyName,
              },
              displayOrder
            });
          });
        }
        const localizedMessage = localizedVal(validateMessage);

        // Remove duplicate error messages for extended date component
        const isDuplicate: boolean = errorStateProps.some(
          (err: Errors): boolean =>
            err.message.message === localizedMessage && err.message.pageReference === pageReference
        );

        if (!isDuplicate && type !== 'Attachment') {
          // @ts-ignore
          errorStateProps.push({
            message: {
              message: localizedMessage,
              sourceMessage,
              pageReference,
              fieldId,
              propertyName
            },
            displayOrder
          });
        }
      }

    }

    if (errorStateProps.length > 0) {
      setErrorMessages([...errorStateProps]);
    }
  }

  const setLanguage = () => {
    lang = getCurrentLanguage();
    setSelectedLang(lang);
  };

  // To update the title when the translated assignment locale is available.
  useEffect(() => {
    const updateHeaderTimeout = setTimeout(() => {
      const resolvedHeader = localizedVal(
        containerName,
        localeCategory
      );

      setHeader(resolvedHeader);

      checkErrorMessages();
    }, 60);

    return () => clearTimeout(updateHeaderTimeout);
  }, [headerLocaleLocation, containerName, selectedLang]);

  useEffect(() => {
    if (header) {
      setPageTitle(false);
    }
  }, [header]);

  useEffect(() => {
    PCore.getPubSubUtils().subscribe('forceRefreshRootComponent', setLanguage, 'forceRefreshRootComponent');
    PCore.getPubSubUtils().subscribe('callLocalActionSilently', callLocalActionSilently, 'callLocalActionSilently');
    PCore.getPubSubUtils().subscribe('languageToggleTriggered', refreshView, 'languageToggleTriggered');

    return () => {
      PCore.getPubSubUtils().unsubscribe('forceRefreshRootComponent', 'forceRefreshRootComponent');
      PCore.getPubSubUtils().unsubscribe('callLocalActionSilently', 'callLocalActionSilently');
      PCore.getPubSubUtils().unsubscribe('languageToggleTriggered', 'languageToggleTriggered');
    };
  }, [getPConnect]);

  function clearErrors() {
    errorMessages.forEach((error) =>
      PCore.getMessageManager().clearMessages({
        property: '',
        pageReference: error.message.pageReference,
        category: "Property",
        context,
        type: "error",
      }),
    );
  }

  // When screen has autocomplete it is re-rendered to present field errors. This means the error is missed in the error summary.
  // Using the subscription below it checks for an error and if present sets the auto complete error.
  PCore.getPubSubUtils().subscribe(
    "autoCompleteFieldPresent",
    (errorMessage) => {
      setHasAutoCompleteError(errorMessage);
    },
  );

  // Fetches and filters any validatemessages on fields on the page, ordering them correctly based on the display order set in DefaultForm.
  // Also adds the relevant fieldID for each field to allow error summary links to move focus when clicked. This process uses the
  // name prop on the input field in most cases, however where there is a deviation (for example, in Date component, where the first field
  // has -day appended), a fieldId stateprop will be defined and this will be used instead.
  useEffect(() => {
    checkErrorMessages();
  }, [children, hasAutoCompleteError]);

  useEffect(() => {
    if (errorMessages?.length === 0) {
      const bodyfocus: any = document.getElementsByClassName(
        "govuk-template__body",
      )[0];
      bodyfocus.focus();
    }
  }, [children]);

  function showErrorSummary() {
    setErrorMessages([]);
    checkErrorMessages();
  }

  function onSaveActionSuccess(data) {
    actionsAPI.cancelAssignment(itemKey).then(() => {
      PCore.getPubSubUtils().publish(
        PCore.getConstants().PUB_SUB_EVENTS.CASE_EVENTS.CREATE_STAGE_SAVED,
        data,
      );
    });
  }

  function handleBackLinkforInvalidDate() {
    const childPconnect = children[0]?.props?.getPConnect();
    const dateField = PCore.getFormUtils()
      .getEditableFields(childPconnect.getContextName())
      .filter((field) => field.type.toLowerCase() === "date");
    if (dateField) {
      dateField?.forEach((field) => {
        const childPagRef = childPconnect.getPageReference();
        const pageRef =
          thePConn.getPageReference() === childPagRef
            ? thePConn.getPageReference()
            : childPagRef;
        const storedRefName = field.name?.replace(pageRef, "");
        const storedDateValue = childPconnect.getValue(`.${storedRefName}`);
        if (!dayjs(storedDateValue, "YYYY-MM-DD", true).isValid()) {
          childPconnect.setValue(`.${storedRefName}`, "");
        }
      });
    }
  }

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
  }

  async function buttonPress(sAction: string, sButtonType: string) {
    const serviceStatusResponse = await getServiceStatus();
    if (!serviceStatusResponse.isServiceHealthy) {
      setServiceStatus(serviceStatusResponse);
      PCore.getPubSubUtils().publish("CUSTOM_EVENT_PAGE_NAVIGATION"); // Triggering an event on page navigation
      return;
    }

    if (sButtonType === "secondary") {
      switch (sAction) {
        case "navigateToStep": {
          handleBackLinkforInvalidDate(); // clears the date value if there is invalid date, allowing back btn click(ref bug-7756)
          const navigatePromise = navigateToStep("previous", itemKey);

          clearErrors();

          navigatePromise
            .then(() => {
              scrollToTop();
            })
            .catch(() => {
              scrollToTop();
              showErrorSummary();
            });

          break;
        }

        case "saveAssignment": {
          const caseID = thePConn.getCaseInfo().getKey();
          const assignmentID = thePConn.getCaseInfo().getAssignmentID();
          const savePromise = saveAssignment(itemKey);

          savePromise
            .then(() => {
              onAssignmentPageExit();
              const caseType = thePConn
                .getCaseInfo()
                .c11nEnv.getValue(PCore.getConstants().CASE_INFO.CASE_TYPE_ID);
              onSaveActionSuccess({ caseType, caseID, assignmentID });
              scrollToTop();
            })
            .catch(() => {
              scrollToTop();
              showErrorSummary();
            });

          break;
        }

        case "cancelAssignment": {
          // check if create stage (modal)
          const { PUB_SUB_EVENTS } = PCore.getConstants();
          const { publish } = PCore.getPubSubUtils();
          if (isCreateStage) {
            const cancelPromise = cancelCreateStageAssignment(itemKey);

            cancelPromise
              .then((data) => {
                publish(PUB_SUB_EVENTS.EVENT_CANCEL, data);
                scrollToTop();
              })
              .catch(() => {
                scrollToTop();
                showErrorSummary();
              });
          } else {
            const cancelPromise = cancelAssignment(itemKey);

            cancelPromise
              .then((data) => {
                publish(PUB_SUB_EVENTS.EVENT_CANCEL, data);
                scrollToTop();
              })
              .catch(() => {
                scrollToTop();
                showErrorSummary();
              });
          }
          break;
        }

        default:
          break;
      }
    } else if (sButtonType === "primary") {

      switch (sAction) {
        case "finishAssignment": {
          const finishPromise = finishAssignment(itemKey);

          finishPromise
            .then(() => {
              setErrorMessages([]);
              onAssignmentPageExit();
              scrollToTop();
              PCore.getPubSubUtils().publish("CustomAssignmentFinished");
            })
            .catch(() => {
              scrollToTop();
              showErrorSummary();
            });
          break;
        }

        default:
          break;
      }
      sessionStorage.setItem("isAnsSaved", "true");
    }
  }
  function _onButtonPress(sAction: string, sButtonType: string) {
    onAssignmentPageExit();
    buttonPress(sAction, sButtonType);
  }

  useEffect(() => {
    if (actionButtons) {
      setArSecondaryButtons(actionButtons.secondary);
    }
  }, [actionButtons]);

  function handleClick(e: MouseEvent<HTMLAnchorElement>): void {
    e.preventDefault();
    if (!e.currentTarget.href.includes('#')) return;
    const ref = e.currentTarget.href.split('#').pop();
    const target: HTMLElement | null = document.getElementById(ref as string);

    // / Move focus to the element, if we have found a valid target
    if (target !== null) {
      // For autocomplete fields, find the input inside the wrapper
      const input = target.querySelector('input') as HTMLInputElement;
      if (input != null) {
        input.focus();
      } else {
        target.focus();
      }
    }
  }

  useEffect(() => {
    if (errorMessages.length === 0) return;

    setErrorMessages(prevErrorMessages =>
      prevErrorMessages.map(item => {
        const sourceMessage = item.message.sourceMessage || item.message.message;

        return {
          ...item,
          message: {
            ...item.message,
            message: localizedVal(sourceMessage, 'Messages')
          }
        };
      })
    );
  }, [selectedLang]);


  function renderAssignmentCard() {
    return (
      <ErrorMsgContext.Provider
        value={{
          errorMsgs: errorMessages,
          refreshValidationSummary: () => checkErrorMessages()
        }}
      >
        <AssignmentCard
          getPConnect={getPConnect}
          itemKey={itemKey}
          actionButtons={actionButtons}
          onButtonPress={buttonPress}
          errorMsgs={errorMessages}
        >
          {children}
        </AssignmentCard>
      </ErrorMsgContext.Provider>
    );
  }

  // TODO: Refactor the form tag removal logic below as part of lift and shift.
  const isDateOfBirthPage: boolean = ["Your date of birth"].includes(containerName);
  return (
    <ServiceFallbackPageWrapper serviceStatus={serviceStatus}>
      <div id="Assignment">
        {arSecondaryButtons?.map((sButton) =>
          sButton.name === "Previous" ? (
            <BackLink
              handleBackLink={(e) => {
                (e.target as HTMLElement).blur();
                _onButtonPress(sButton.jsAction, "secondary");
              }}
              text={t("BACK")}
            ></BackLink>
          ) : null,
        )}
        <MainWrapper>
          {errorMessages?.length > 0 && (
            <ErrorSummary.Root id="error-summary">
              <ErrorSummary.Alert>
                <ErrorSummary.Title>{t("THERE_IS_A_PROBLEM")}</ErrorSummary.Title>
                <ErrorSummary.Body>
                  <ErrorSummary.List>
                    {errorMessages.map((error) => (
                      <ErrorSummary.ListItem key={error.message.fieldId}>
                        <ErrorSummary.Link
                          href={`#${error.message.fieldId}`}
                          onClick={handleClick}
                        >
                          {localizedVal(error.message.message, localeCategory, localeReference)}
                        </ErrorSummary.Link>
                      </ErrorSummary.ListItem>
                    ))}
                  </ErrorSummary.List>
                </ErrorSummary.Body>
              </ErrorSummary.Alert>
            </ErrorSummary.Root>
          )}

          {(!isOnlyFieldDetails.isOnlyField ||
            containerName?.toLowerCase().includes("check your answer") ||
            containerName?.toLowerCase().includes("declaration")) && (
              <h1 className="govuk-heading-l">{header}</h1>
            )}
          {isDateOfBirthPage ? (
            renderAssignmentCard()
          ) : (
            <form onSubmit={onSubmit}>{renderAssignmentCard()}</form>
          )}
        </MainWrapper>
      </div>
    </ServiceFallbackPageWrapper >
  );
}

Assignment.propTypes = {
  children: PropTypes.node.isRequired,
  getPConnect: PropTypes.func.isRequired,
  itemKey: PropTypes.string,
  isCreateStage: PropTypes.bool,
};

Assignment.defaultProps = {
  itemKey: null,
  isCreateStage: false,
};
