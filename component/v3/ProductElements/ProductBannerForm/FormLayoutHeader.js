import BackButton from "@/component/v3/FormElements/BackButton";
import BadgeInstant from "@/component/v4/BadgeInstant";
import BadgePaperPolicy from "@/component/v4/BadgePaperPolicy";
import BadgeStep from "@/component/v4/BadgeStep";
import FormHeader from "@/component/v3/FormElements/FormHeader";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

const FormLayoutHeader = ({
  backButton,
  handleBackButton,
  showBadge,
  showPaperBadge,
  currentStep,
  totalSteps,
  heading,
  description,
}) => {
  return (
    <>
      {(backButton || totalSteps) && (
        <div className="d-flex align-items-center gap-3 mb-2">
          {backButton && (
            <BackButton
              icon={<ArrowLeft />}
              closeButton={true}
              onClick={handleBackButton}
              customClass="position-static"
            />
          )}
          {totalSteps && (
            <BadgeStep currentStep={currentStep} totalSteps={totalSteps} />
          )}
        </div>
      )}
      {showBadge && <BadgeInstant isAbsolute={true} />}
      {showPaperBadge && <BadgePaperPolicy isAbsolute={true} />}
      <FormHeader>
        {heading && (
          <h3
            className="font28-b text-secondary mb-0 text-start"
            dangerouslySetInnerHTML={{ __html: heading }}
          />
        )}
        {description && (
          <p
            className="font18-m text-secondaryLight mt-2 mb-0 text-start"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        )}
      </FormHeader>
    </>
  );
};

export default FormLayoutHeader;
