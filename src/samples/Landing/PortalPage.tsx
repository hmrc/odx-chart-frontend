import { useTranslation } from 'react-i18next';
import ClaimsList from '../../components/templates/ClaimList';
import { CasesType } from '../../components/templates/Claim.types';
import { C11nEnv } from '@pega/pcore-pconnect-typedefs/interpreter/c11n-env';
import { Link, WarningText } from 'hmrc-gds-react-components';

interface PortalPageProps {
  inProgressClaims: CasesType;
  submittedClaims: CasesType;
  oldComplaintsSvcUrl: string;
  assignmentPConn: C11nEnv;
  setShowLandingPage: React.Dispatch<React.SetStateAction<boolean>>;
  setDisplayBackLink: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function PortalPage({
  inProgressClaims,
  submittedClaims,
  oldComplaintsSvcUrl,
  assignmentPConn,
  setShowLandingPage,
  setDisplayBackLink
}: PortalPageProps) {
  const { t } = useTranslation();

  return (
    <>
      {inProgressClaims?.length > 0 && (
        <ClaimsList
          thePConn={assignmentPConn}
          cases={inProgressClaims}
          title={t('COMPLAINTS_IN_PROGRESS')}
          rowClickAction='OpenAssignment'
          setShowLandingPage={setShowLandingPage}
        >
          <WarningText text={t('WARNING_TEXT_IN_PORTAL_PAGE')} iconFallbackText={t('GDS_INFO_WARNING')} />
          {oldComplaintsSvcUrl?.trim().length > 0 && <p className="govuk-body">
            {t('CONTINUE_WITH_A_COMPLAINT_YOU_HAVE_ALREADY_STARTED')} <Link href={oldComplaintsSvcUrl} opensInNewTab>{t('OLDER_COMPLAINTS_SERVICE')} {t('OPENS_IN_NEW_TAB')}</Link>.
          </p>
          }
        </ClaimsList>
      )}

      {submittedClaims?.length > 0 && (
        <ClaimsList
          thePConn={assignmentPConn}
          cases={submittedClaims}
          title={t('SUBMITTED_COMPLAINTS')}
          rowClickAction='OpenCase'
          setShowLandingPage={setShowLandingPage}
          setDisplayBackLink={setDisplayBackLink}
        />
      )}
    </>
  );
}
