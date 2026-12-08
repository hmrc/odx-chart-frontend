// from react_root.js
import { createRoot } from 'react-dom/client';
import TopLevelApp from './samples/Routes';
import '../assets/css/appStyles.scss';
import './i18n';
import { GOVUKFrontendProvider } from 'hmrc-gds-react-components';
const outletElement = document.getElementById('outlet');

if (outletElement) {
  const root = createRoot(outletElement);
  root.render(
    <>
      <GOVUKFrontendProvider>
        <span className='govuk-visually-hidden' id='titleAlert' role='alert' aria-live='polite'></span>
        <TopLevelApp />
      </GOVUKFrontendProvider>
    </>
  );
}
