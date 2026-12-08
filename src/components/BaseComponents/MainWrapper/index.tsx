import PageNotWorkingProperly from "../../AppComponents/PageNotWorkingProperly";
import { PageTemplate } from "hmrc-gds-react-components";

export default function MainWrapper({
  children,
  showPageNotWorkingLink = true,
}) {
  return (
    <PageTemplate.Main>
      <div className="govuk-grid-row">
        <div className="govuk-grid-column-two-thirds">
          {children}
          {showPageNotWorkingLink && <PageNotWorkingProperly />}
        </div>
      </div>
    </PageTemplate.Main>
  );
}
