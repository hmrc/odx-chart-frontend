import React from 'react';
import scrollToTop from '../../components/helpers/scrollToTop';
import { useTranslation } from 'react-i18next';
import { Button, ButtonVariant, Heading, SummaryList } from 'hmrc-gds-react-components';
import useDateTimeFormatter from '../../components/helpers/hooks/useDateTimeFormatter';
import { ClaimsListProps } from './Claim.types';
import { onReviewPageEnter, resetContainer } from '../helpers/utils';
import { REVIEW_PAGE_NAME } from '../helpers/constants';

declare const PCore: any;

export default function ClaimsList(props: ClaimsListProps) {
  const {
    thePConn,
    cases,
    title,
    rowClickAction,
    setShowLandingPage,
    setDisplayBackLink,
    children
  } = props;
  const { t } = useTranslation();
  const { getFormattedDate } = useDateTimeFormatter();

  function openPegaPortalPage() {
    scrollToTop();
    setShowLandingPage(false);
  }

  async function _rowClick(e, pzInsKey: string, pyAssignmentID: string) {
    e.preventDefault();
    try {
      sessionStorage.setItem('assignmentFinishedFlag', 'false');
      const container = 'primary';
      const target = `${PCore.getConstants().APP.APP}/${container}`;

      resetContainer(thePConn);

      if (rowClickAction === 'OpenAssignment') {
        await PCore.getMashupApi().openAssignment(pyAssignmentID, target, { containerName: container });
      } else if (rowClickAction === 'OpenCase') {
        setDisplayBackLink(true);
        await PCore.getMashupApi().openCase(pzInsKey, target, { pageName: REVIEW_PAGE_NAME });
        onReviewPageEnter(pzInsKey);
      }

      openPegaPortalPage();
    } catch (err) {
      console.error('Error opening row:', err);
    }
  }
  return (
    <>
      <Heading headingLevel={2}
        className={`govuk-heading-l ${title === t('SUBMITTED_COMPLAINTS') ? 'govuk-!-padding-top-4' : ''}`}
      >
        {title}
      </Heading>
      {children}
      {cases?.map(claimItem => (
        <React.Fragment key={claimItem.pyID}>
          <SummaryList.Root>
            <SummaryList.Row>
              <SummaryList.Term> {t('CREATED_DATE')} </SummaryList.Term>
              <SummaryList.Value> {getFormattedDate(claimItem.pxCreateDateTime)} </SummaryList.Value>
            </SummaryList.Row>
            <SummaryList.Row>
              <SummaryList.Term> {title === t('SUBMITTED_COMPLAINTS') ? t('SUBMITTED_DATE') : t('LAST_SAVED')} </SummaryList.Term>
              <SummaryList.Value> {title === t('SUBMITTED_COMPLAINTS') ? getFormattedDate(claimItem.Complaint.SubmittedTime) : getFormattedDate(claimItem.pxUpdateDateTime)} </SummaryList.Value>
            </SummaryList.Row>
            {claimItem.Complaint?.ComplaintAboutLabel && claimItem.Complaint.ComplaintAboutLabel.trim() !== '' && (
              <SummaryList.Row>
                <SummaryList.Term> {t('COMPLAINT_ABOUT')} </SummaryList.Term>
                <SummaryList.Value> {claimItem.Complaint.ComplaintAboutLabel} </SummaryList.Value>
              </SummaryList.Row>)}
          </SummaryList.Root>
          <Button
            variant={ButtonVariant.Secondary}
            onClick={e => {
              _rowClick(e, claimItem.pzInsKey, claimItem.pyAssignmentID);
            }}
            text={t(claimItem.pyStatusWork === "Open-InProgress" ? t('CONTINUE_COMPLAINT') : t('VIEW_COMPLAINT'))}
          />
        </React.Fragment>
      ))}
    </>
  );
}
