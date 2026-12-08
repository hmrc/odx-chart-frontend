import type { PConnFieldProps } from '@pega/react-sdk-components/lib/types/PConnProps';
import { useTranslation } from 'react-i18next';
import { isCSV } from '../../helpers/utils';
import { SummaryRowHelper } from 'hmrc-dxapi-components-package';

interface HmrcOdxTestProps extends PConnFieldProps {
  // If any, enter additional props that only exist on this componentName
  stepId?: any;
}

// Duplicated runtime code from React SDK

// props passed in combination of props from property panel (config.json) and run time props from Constellation
// any default values in config.pros should be set in defaultProps at bottom of this file
export default function GDSCheckAnswers(props: HmrcOdxTestProps) {
  const { label, value, stepId, getPConnect, placeholder, helperText } = props;
  const pConn = getPConnect();
  const { t } = useTranslation();


  return (
    <SummaryRowHelper
      label={label}
      value={value}
      stepId={stepId}
      pConnectObject={pConn}
      changeButtonText={t('GDS_ACTION_CHANGE')}
      missingValueText={placeholder ?? helperText}
      isCSV={isCSV(props)}
    />
  );
}
