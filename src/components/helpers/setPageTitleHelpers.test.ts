import '@testing-library/jest-dom';
import setPageTitle, { registerServiceName, resetTitlePollState } from '../../components/helpers/setPageTitleHelpers';
import { screen } from '@testing-library/react';

// ********************
// MOCKS
// ********************
jest.mock('i18next', () => {
  const translations: Record<string, string> = {
    ERROR: 'Error',
    MAKE_A_COMPLAINT_TO_HMRC: 'Gwneud cwyn i CThEF',
    'Page Heading': 'Page Heading',
    SUPPORT_HEADING: 'Do you need extra support from HMRC?'
  };

  const translationsByLanguage: Record<string, Record<string, string>> = {
    en: {
      MAKE_A_COMPLAINT_TO_HMRC: 'Make a complaint to HMRC',
      SUPPORT_HEADING: 'Do you need extra support from HMRC?'
    },
    cy: {
      MAKE_A_COMPLAINT_TO_HMRC: 'Gwneud cwyn i CThEF',
      SUPPORT_HEADING: 'A oes angen i chi gael cymorth ychwanegol gan CThEF?'
    }
  };

  const t = (key: string, options?: { lng?: string }) => translationsByLanguage[options?.lng]?.[key] || translations[key] || key;

  return {
    __esModule: true,
    default: { t },
    t
  };
});

// ********************
// SET UP
// ********************
beforeEach(() => {
  jest.useFakeTimers();
  sessionStorage.removeItem('rsdk_locale');
  registerServiceName('Complain to HMRC');
});

afterEach(() => {
  jest.clearAllTimers();
  resetTitlePollState();
  document.body.innerHTML = '';
  document.title = '';
});

// reusable helper
const setH1WithInnerText = (text: string) => {
  document.body.innerHTML = `<h1>${text}</h1>`;
  const h1 = screen.getByRole('heading', { level: 1 });
  if (h1) {
    Object.defineProperty(h1, 'innerText', {
      value: text,
      configurable: true
    });
  }
};

/*  ***************
 * ASSERTIONS
 ***************  */

describe('Given setPageTitle helper is used', () => {
  describe('When the selected language differs from i18next current language', () => {
    beforeEach(() => {
      registerServiceName('MAKE_A_COMPLAINT_TO_HMRC');
    });

    it('Then it uses the selected Welsh language for both heading and service name', () => {
      sessionStorage.setItem('rsdk_locale', 'cy_GB');
      setH1WithInnerText('SUPPORT_HEADING');

      setPageTitle();

      expect(document.title).toBe('A oes angen i chi gael cymorth ychwanegol gan CThEF? - Gwneud cwyn i CThEF - GOV.UK');
    });

    it('Then it uses the selected English language for both heading and service name', () => {
      sessionStorage.setItem('rsdk_locale', 'en_GB');
      setH1WithInnerText('SUPPORT_HEADING');

      setPageTitle();

      expect(document.title).toBe('Do you need extra support from HMRC? - Make a complaint to HMRC - GOV.UK');
    });
  });

  describe('When a single H1 exists but contains no text', () => {
    it('Then it waits until the H1 is populated before setting the title', () => {
      document.body.innerHTML = '<h1></h1>';
      document.title = 'Loading';

      setPageTitle();

      jest.advanceTimersByTime(400);

      expect(document.title).toBe('Loading');

      setH1WithInnerText('Page Heading');

      jest.advanceTimersByTime(200);

      expect(document.title).toBe('Page Heading - Complain to HMRC - GOV.UK');
    });
  });

  describe('When no populated H1 becomes available', () => {
    it('Then polling stops after maximum retry attempts', () => {
      document.body.innerHTML = '';
      document.title = 'Loading';

      setPageTitle();

      jest.advanceTimersByTime(2500);

      expect(document.title).toBe('Loading');
    });
  });
  describe('When errorProperty is true and polling is required', () => {
    it('Then it preserves the error prefix when the title is eventually set', () => {
      document.body.innerHTML = '';
      setPageTitle(true);

      setTimeout(() => {
        setH1WithInnerText('Page Heading');
      }, 200);

      jest.advanceTimersByTime(500);

      expect(document.title).toBe('Error: Page Heading - Complain to HMRC - GOV.UK');
    });
  });
  describe('When rsdk_locale differs from i18n language', () => {
    it('Then rsdk_locale takes precedence', () => {
      sessionStorage.setItem('rsdk_locale', 'cy_GB');

      setH1WithInnerText('SUPPORT_HEADING');
      registerServiceName('MAKE_A_COMPLAINT_TO_HMRC');
      setPageTitle();

      expect(document.title).toBe('A oes angen i chi gael cymorth ychwanegol gan CThEF? - Gwneud cwyn i CThEF - GOV.UK');
    });
  });
  describe('When there is a single H1 element', () => {
    beforeEach(() => {
      setH1WithInnerText('Page Heading');
    });

    it('Then it sets the full page title with service name', () => {
      setPageTitle();
      jest.advanceTimersByTime(300);

      expect(document.title).toBe('Page Heading - Complain to HMRC - GOV.UK');
    });

    it('Then it adds error prefix when errorProperty is true', () => {
      setPageTitle(true);
      jest.advanceTimersByTime(300);

      expect(document.title).toBe('Error: Page Heading - Complain to HMRC - GOV.UK');
    });
  });

  describe('When there is no H1 element', () => {
    beforeEach(() => {
      setH1WithInnerText('');
      document.title = 'Current title';
    });

    it('Then it keeps the current title until a page heading is available', () => {
      setPageTitle();
      jest.advanceTimersByTime(2000);

      expect(document.title).toBe('Current title');
    });
  });

  describe('When only page heading exists (no service override)', () => {
    beforeEach(() => {
      setH1WithInnerText('Page Heading');
      registerServiceName('');
    });

    it('Then it sets title using only page heading', () => {
      setPageTitle();
      jest.advanceTimersByTime(300);

      expect(document.title).toBe('Page Heading - GOV.UK');
    });
  });

  describe('When there is no H1 and no service name', () => {
    beforeEach(() => {
      setH1WithInnerText('');
      registerServiceName('');
      document.title = 'Current title';
    });

    it('Then it keeps the current title until a page heading is available', () => {
      setPageTitle();
      jest.advanceTimersByTime(2000);

      expect(document.title).toBe('Current title');
    });
  });

  describe('When titleAlert element is present', () => {
    it('Then it updates titleAlert innerHTML', () => {
      document.body.innerHTML = `
        <h1>Page Heading</h1>
        <div id="titleAlert" data-test-id="titleAlert"></div>`;

      const h1 = screen.getByRole('heading', { level: 1 });

      Object.defineProperty(h1, 'innerText', {
        value: 'Page Heading',
        configurable: true
      });

      setPageTitle();
      jest.advanceTimersByTime(300);

      const titleAlert = screen.getByTestId('titleAlert');

      expect(titleAlert?.innerHTML).toBe('Page Heading - Complain to HMRC - GOV.UK');
    });
  });

  describe('When multiple H1 elements exist initially', () => {
    beforeEach(() => {
      document.body.innerHTML = `
        <h1>Page Heading</h1>
        <h1>Second Heading</h1>
      `;

      const h1s = screen.getAllByRole('heading', { level: 1 });

      Object.defineProperty(h1s[0], 'innerText', {
        value: 'Page Heading',
        configurable: true
      });

      Object.defineProperty(h1s[1], 'innerText', {
        value: 'Second Heading',
        configurable: true
      });
    });

    it('Then it waits until only one H1 exists and sets the title', () => {
      setPageTitle();

      setTimeout(() => {
        document.body.innerHTML = `<h1>Page Heading</h1>`;

        const h1 = screen.getByRole('heading', { level: 1 });

        Object.defineProperty(h1!, 'innerText', {
          value: 'Page Heading',
          configurable: true
        });
      }, 200);

      jest.advanceTimersByTime(500);

      expect(document.title).toBe('Page Heading - Complain to HMRC - GOV.UK');
    });
  });

  describe('When custom service name is registered', () => {
    beforeEach(() => {
      setH1WithInnerText('Page Heading');
      registerServiceName('Custom Service');
    });

    it('Then it uses the updated service name', () => {
      setPageTitle();
      jest.advanceTimersByTime(300);

      expect(document.title).toBe('Page Heading - Custom Service - GOV.UK');
    });
  });

  describe('When multiple H1 elements are present initially', () => {
    it('Then it waits until exactly one populated H1 is present', () => {
      document.body.innerHTML = '<h1>First heading</h1><h1>Second heading</h1>';
      document.title = 'Loading - Complain to HMRC - GOV.UK';
      setPageTitle();

      jest.advanceTimersByTime(200);
      expect(document.title).toBe('Loading - Complain to HMRC - GOV.UK');

      setH1WithInnerText('Page Heading');
      jest.advanceTimersByTime(200);

      expect(document.title).toBe('Page Heading - Complain to HMRC - GOV.UK');
    });
  });

  describe('When the calculated title is already current', () => {
    it('Then it does not update the document title again', () => {
      setH1WithInnerText('Page Heading');
      document.title = 'Page Heading - Complain to HMRC - GOV.UK';
      const titleSetter = jest.spyOn(document, 'title', 'set');

      setPageTitle();

      expect(titleSetter).not.toHaveBeenCalled();
    });
  });

  describe('When page title is reset before setting', () => {
    beforeEach(() => {
      setH1WithInnerText('Page Heading');
      document.title = 'Old Title';
    });

    it('Then it clears the old title before setting new one', () => {
      setPageTitle();
      jest.advanceTimersByTime(300);

      expect(document.title).not.toBe('Old Title');
      expect(document.title).toBe('Page Heading - Complain to HMRC - GOV.UK');
    });
  });
});
