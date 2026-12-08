
import React, { useEffect, useState } from 'react';
import { SummaryList } from 'hmrc-gds-react-components';
import { ReadOnlyDisplayProps } from './ReadOnlyDisplay.types';
import { isCSV } from '../../helpers/utils';

export default function ReadOnlyDisplay(props: ReadOnlyDisplayProps) {
  const { label, value, name } = props;

  const [formattedValue, setFormattedValue] = useState<string | string[]>(
    value
  );

  useEffect(() => {
    if (isCSV(props)) {
      const formatValue = value?.split(',').map((item: string) => item.trim());
      setFormattedValue(formatValue);
    }
  }, [name, value]);

  const renderValue = Array.isArray(formattedValue) ? (
    <>
      {formattedValue.map((item) => (
        <React.Fragment key={item}>
          {item}
          <br />
        </React.Fragment>
      ))}
    </>
  ) : (
    formattedValue || value
  );

  return (
    <SummaryList.Row>
      <SummaryList.Term> {label} </SummaryList.Term>
      <SummaryList.Value>
        <span data-is-csv={isCSV(props) ? 'true' : 'false'}>
          {renderValue}
        </span>
      </SummaryList.Value>
    </SummaryList.Row>

  );
}
