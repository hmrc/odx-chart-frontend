import { useContext } from 'react';
import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import useIsOnlyField from '../../../../hooks/useOnlyField';

import GDSCheckAnswers from '../../../BaseComponents/CheckAnswer';
import { ReadOnlyDefaultFormContext } from '../../../../context/FormContext';
import { checkStatus } from 'hmrc-dxapi-components-package';
import { SummaryList } from 'hmrc-gds-react-components';

interface HmrcOdxGdsTextPresentationProps extends PConnFieldProps {
  stepId: any;
  displayOrder?: any;
}

// props passed in combination of props from property panel (config.json) and run time props from Constellation
// any default values in config.pros should be set in defaultProps at bottom of this file
export default function HmrcOdxGdsTextPresentation(props: HmrcOdxGdsTextPresentationProps) {
  const {
    value = '',
    readOnly = true,
    getPConnect
  } = props;
  const { hasBeenWrapped } = useContext(ReadOnlyDefaultFormContext);

  let label = props.label;
  const { isOnlyField, overrideLabel } = useIsOnlyField(props.displayOrder);
  if (isOnlyField && !readOnly) label = overrideLabel.trim() ? overrideLabel : label;

  const formatValue = (val: string) => {
    return val
      .toUpperCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s/g, '')
      .replace(/(.{2})/g, '$1 ')
      .trim();
  };
  const inprogressStatus = checkStatus();
  if (hasBeenWrapped && props.stepId && inprogressStatus === 'Open-InProgress') {
    return (
      <GDSCheckAnswers
        label={label}
        value={formatValue(value)}
        stepId={props.stepId}
        getPConnect={getPConnect}
        required={false}
        disabled={false}
        validatemessage=''
        onChange={undefined}
        readOnly={false}
        testId=''
        helperText=''
        hideLabel={false}
      />
    );
  }

  if (readOnly) {
    return (
      <SummaryList.Row>
        <SummaryList.Term> {label} </SummaryList.Term>
        <SummaryList.Value>
          {formatValue(value)}
        </SummaryList.Value>
      </SummaryList.Row>

    );
  }
}
