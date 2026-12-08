import React, { ReactElement } from 'react';
import LoadingSpinner, { LoadingSpinnerProps } from './LoadingSpinner';
import { PageTemplate } from "hmrc-gds-react-components";

interface LoadingWrapperProps {
  pageIsLoading: boolean;
  spinnerProps: LoadingSpinnerProps;
  children: ReactElement;
}

const LoadingWrapper = ({ pageIsLoading, spinnerProps, children }: LoadingWrapperProps) => {
  return pageIsLoading ? (
    <PageTemplate.WidthContainer className='loader-container'>
      <PageTemplate.Main>
        <LoadingSpinner {...spinnerProps} />
      </PageTemplate.Main>
    </PageTemplate.WidthContainer>
  ) : (
    children
  );
};

export default LoadingWrapper;
