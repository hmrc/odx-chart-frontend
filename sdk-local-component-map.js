// Statically load all "local" components that aren't yet in the npm package
import {
  TextInputWrapper,
  RadioButtonGroupWrapper,
  CheckboxWrapper,
  ActionButtons,
  AssignmentCard,
  FlowContainer,
  View,
  ViewContainer,
  CaseView,
  GroupWrapper,
  DefaultFormWrapper,
  HmrcOdxGdsCheckAnswersPage,
  HmrcOdxCheckAnswers,
  HmrcOdxExtendedDate,
  HmrcOdxGoBackGoBack,
  HmrcOdxComplexQuestionExplanation,
  HmrcOdxNavigationLink,
  DateInputWrapper,
  DateErrorFormatter,
  DateErrorTargetFields,
  AutocompleteWrapper,
  TextAreaWrapper,
  AttachmentWrapper,
  SummaryListWrapper,
  HmrcOdxBodyText
} from 'hmrc-dxapi-components-package';
// To be replaced by DXAPI library when available
import { DefaultFormContext, ReadOnlyDefaultFormContext, ErrorMsgContext, GroupContext } from './src/context/FormContext';
import GDSCheckAnswers from './src/components/BaseComponents/CheckAnswer/index';
import ReadOnlyDisplay from './src/components/BaseComponents/ReadOnlyDisplay/ReadOnlyDisplay';
import useIsOnlyField from './src/hooks/useOnlyField';
import i18n from './src/i18n';
import HMRCODXGDSTextPresentation from './src/components/custom-sdk/field/HMRC_ODX_GDSTextPresentation';
import Assignment from './src/components/override-sdk/infra/Assignment';
import FieldGroup from './src/components/override-sdk/designSystemExtension/FieldGroup/';
import FieldGroupList from './src/components/override-sdk/designSystemExtension/FieldGroupList/';
import FieldValueList from './src/components/override-sdk/designSystemExtension/FieldGroupList/';
import TemplateDetails from './src/components/override-sdk/template/Details/';
import DateTime from './src/components/override-sdk/field/DateTime';

// localSdkComponentMap is the JSON object where we'll store the components that are
// found locally. If not found here, we'll look in the Pega-provided component map

// update this map when you add new components above
const localSdkComponentMap = {
  RadioButtons: RadioButtonGroupWrapper({
    isOnlyFieldHook: useIsOnlyField,
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    defaultFormContext: DefaultFormContext
  }),
  TextInput: TextInputWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    errorsContext: ErrorMsgContext,
    isOnlyFieldHook: useIsOnlyField
  }),
  Checkbox: CheckboxWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext
  }),
  Group: GroupWrapper({
    isOnlyFieldHook: useIsOnlyField,
    defaultFormContext: DefaultFormContext,
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    groupContext: GroupContext,
    errorContext: ErrorMsgContext,
    gdsCheckAnswers: GDSCheckAnswers,
    readOnlyDisplay: ReadOnlyDisplay
  }),
  Assignment,
  DateTime,
  DefaultForm: DefaultFormWrapper({
    isOnlyFieldHook: useIsOnlyField,
    defaultFormContext: DefaultFormContext,
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext
  }),
  Attachment: AttachmentWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    errorsContext: ErrorMsgContext.Consumer,
    isOnlyFieldHook: useIsOnlyField,
    translationConfig: {
      translator: i18n.t.bind(i18n),
      keys: {
        REMOVE: 'GDS_ACTION_REMOVE',
        CHANGE: 'GDS_ACTION_CHANGE',
        ERROR: 'ERROR',
        STATUSES: {
          UPLOADED: 'FILE_UPLOADED',
          UPLOADING: 'FILE_UPLOADING'
        },
        UPLOAD_PROGRESS_MESSAGE: {
          SINGLE: 'FILE_UPLOAD_PROGRESS_MESSAGE_SINGLE',
          MULTIPLE: 'FILE_UPLOAD_PROGRESS_MESSAGE'
        },
        REMOVE_STATUS_MESSAGE: 'FILE_REMOVE_STATUS_MESSAGE',
        NO_DOCUMENT_UPLOADED: 'NO_DOCUMENT_UPLOADED'
      }
    }
  }),
  CaseView,
  FieldGroup,
  FieldGroupList,
  FieldValueList,
  Details: TemplateDetails,

  // Infra components
  ActionButtons,
  AssignmentCard,
  FlowContainer,
  View,
  ViewContainer,
  // custom-sdk template components
  HMRC_ODX_CheckAnswers: HmrcOdxCheckAnswers,
  HMRC_ODX_GDSCheckAnswersPage: HmrcOdxGdsCheckAnswersPage,
  HMRC_ODX_ExtendedDate: HmrcOdxExtendedDate,

  // Custom field components
  HMRC_ODXGoBack_GoBack: HmrcOdxGoBackGoBack,
  HMRC_ODX_ComplexQuestionExplanation: HmrcOdxComplexQuestionExplanation,
  HMRC_ODX_NavigationLink: HmrcOdxNavigationLink,
  // Field components

  Date: DateInputWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    defaultFormContext: DefaultFormContext,
    isOnlyFieldHook: useIsOnlyField,
    dateErrorFormatterHelper: DateErrorFormatter,
    dateErrorTargetFieldsHelper: DateErrorTargetFields,
    errorsContext: ErrorMsgContext
  }),
  AutoComplete: AutocompleteWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    errorsContext: ErrorMsgContext,
    isOnlyFieldHook: useIsOnlyField,
    translationConfig: {
      translator: i18n.t.bind(i18n),
      keys: {
        ASSISTIVE_HINT: 'ASSISTIVE_HINT',
        NO_RESULTS: 'NO_RESULTS',
        GDS_ACTION_CHANGE: 'GDS_ACTION_CHANGE'
      }
    }
  }),
  HMRC_ODX_GDSTextPresentation: HMRCODXGDSTextPresentation,
  TextArea: TextAreaWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext,
    isOnlyFieldHook: useIsOnlyField,
    errorsContext: ErrorMsgContext,
    defaultFormContext: DefaultFormContext,
    translationConfig: {
      translator: i18n.t.bind(i18n),
      keys: {
        YOU_HAVE: 'YOU_HAVE',
        REMAINING: 'REMAINING',
        TOO_MANY: 'TOO_MANY',
        CHARACTER: 'CHARACTER',
        CHARACTERS: 'CHARACTERS',
        GDS_ACTION_CHANGE: 'GDS_ACTION_CHANGE'
      }
    }
  }),
  HMRC_ODX_GDSSummaryList: SummaryListWrapper({
    readOnlyDefaultFormContext: ReadOnlyDefaultFormContext
  }),
  HMRC_ODX_BodyText: HmrcOdxBodyText
  /* map end - DO NOT REMOVE */
};

export default localSdkComponentMap;
