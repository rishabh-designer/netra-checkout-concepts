import FormCard from "@/component/v3/FormElements/FormCard";
import FormLayoutLpHeader from "./FormLayoutLpHeader";

const FormLayout = ({
  children,
  backButton,
  handleBackButton,
  showBadge,
  showPaperBadge,
  currentStep,
  totalSteps,
  heading,
  description,
  cover,
  startingPrice,
  customClass,
  icon,
  isLp = false,
  hideHeader = false,
}) => {
  return (
    <FormCard customClass={customClass}>
      {!hideHeader && (
        <FormLayoutLpHeader
          backButton={backButton}
          handleBackButton={handleBackButton}
          totalSteps={totalSteps}
          currentStep={currentStep}
          showBadge={showBadge}
          showPaperBadge={showPaperBadge}
          heading={heading}
          description={description}
          cover={cover}
          startingPrice={startingPrice}
          icon={icon}
        />
      )}
      {children}
    </FormCard>
  );
};

export default FormLayout;
