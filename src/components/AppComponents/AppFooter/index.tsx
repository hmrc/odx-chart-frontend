import { GOVUKFooter, VisuallyHidden } from 'hmrc-gds-react-components';
import { useTranslation } from 'react-i18next';

export default function AppFooter() {
  const { t } = useTranslation();


  const footerContentLinks = [
    { linkHref: 'cookies', linkText: t('COOKIES'), hiddenText: t('OPENS_IN_NEW_TAB') },
    { linkHref: 'accessibility', linkText: t('ACCESSIBILITY'), hiddenText: t('OPENS_IN_NEW_TAB') },
    {
      linkHref:
        'https://www.gov.uk/government/publications/data-protection-act-dpa-information-hm-revenue-and-customs-hold-about-you',
      linkText: t('PRIVACY'), hiddenText: t('OPENS_IN_NEW_TAB')
    },
    {
      linkHref: 'https://www.tax.service.gov.uk/help/terms-and-conditions',
      linkText: t('TERMS_CONDITIONS'), hiddenText: t('OPENS_IN_NEW_TAB')
    },
    { linkHref: 'https://www.gov.uk/help', linkText: t('HELP'), hiddenText: t('OPENS_IN_NEW_TAB') },
    {
      linkHref: 'https://www.gov.uk/government/organisations/hm-revenue-customs/contact',
      linkText: t('CONTACT'), hiddenText: t('OPENS_IN_NEW_TAB')
    },
    { lang: 'cy', hrefLang: 'cy', linkHref: 'https://www.gov.uk/cymraeg', linkText: t('CYMRAEG'), hiddenText: t('OPENS_IN_NEW_TAB_CY') }
  ];



  return (
    <GOVUKFooter.Root>
      <GOVUKFooter.WidthContainer>
        <GOVUKFooter.Crown />

        <GOVUKFooter.Meta>
          <GOVUKFooter.MetaItem grow>
            <GOVUKFooter.InlineListHeading>
              {t('FOOTER_SUPPORT_LINKS')}
            </GOVUKFooter.InlineListHeading>

            <GOVUKFooter.InlineList>
              {footerContentLinks.map((link, index) => (
                <GOVUKFooter.ListItem key={index} variant='inline'>
                  <GOVUKFooter.Link lang={link.lang} hrefLang={link.hrefLang} href={link.linkHref} opensInNewTab={true}>{link.linkText}
                    <VisuallyHidden>
                      {link.hiddenText}
                    </VisuallyHidden>
                  </GOVUKFooter.Link>
                </GOVUKFooter.ListItem>
              ))}
            </GOVUKFooter.InlineList>
            <GOVUKFooter.LicenceLogo />
            <GOVUKFooter.LicenceDescription>
              {t('FOOTER_LISCENSE_P1')}{' '}
              <GOVUKFooter.LicenceLink opensInNewTab={true}>
                {t('FOOTER_LISCENSE_LINK')}
                <VisuallyHidden>
                  {t('OPENS_IN_NEW_TAB')}
                </VisuallyHidden>
              </GOVUKFooter.LicenceLink>{' '}
              {t('FOOTER_LISCENSE_P2')}
            </GOVUKFooter.LicenceDescription>
          </GOVUKFooter.MetaItem>

          <GOVUKFooter.MetaItem>
            <GOVUKFooter.CopyrightLink opensInNewTab={true}>
              {t('COPYRIGHT')}
              <VisuallyHidden>
                {t('OPENS_IN_NEW_TAB')}
              </VisuallyHidden>
            </GOVUKFooter.CopyrightLink>
          </GOVUKFooter.MetaItem>
        </GOVUKFooter.Meta>
      </GOVUKFooter.WidthContainer>
    </GOVUKFooter.Root>
  );
}
