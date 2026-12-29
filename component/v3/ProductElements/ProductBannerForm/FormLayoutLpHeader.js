import Image from "next/image";
import BackButton from "@/component/v3/FormElements/BackButton";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import style from "./style.module.css";

const FormLayoutLpHeader = ({
  backButton,
  handleBackButton,
  currentStep,
  totalSteps,
  heading,
  cover,
  startingPrice,
  icon,
}) => {
  const displayHeading = heading || "Get Insured in 2 minutes";

  return (
    <div style={{ marginBottom: "20px" }}>
      {/* Top row: back button + step chip */}
      <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
        {backButton && (
          <BackButton
            icon={<ArrowLeft />}
            closeButton={true}
            onClick={handleBackButton}
            customClass="position-static"
          />
        )}
        {totalSteps > 0 && (
          <div style={{
            background: "linear-gradient(180deg, #FFFFFF 0%, #EEF4FF 100%)",
            border: "1px solid #DDE8FF",
            borderRadius: "10px",
            padding: "6px 8px",
            fontFamily: "'Anek Latin', sans-serif",
            fontSize: "12px",
            fontWeight: 500,
            color: "#1869F4",
            lineHeight: "1",
            whiteSpace: "nowrap",
          }}>
            Step &bull; {(currentStep || 0) + 1}/{totalSteps}
          </div>
        )}
      </div>

      {/* Heading row: text left, icon right */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
        <div style={{ flex: 1 }}>
          {cover && startingPrice ? (
            <h2 className={style.formHeadingPrice}>
              Get <em>₹{cover}</em> Cover,<br />
              Starting At <em>₹{startingPrice}*</em>/year
            </h2>
          ) : (
            <h2
              className={style.formHeading}
              dangerouslySetInnerHTML={{ __html: displayHeading }}
            />
          )}
        </div>
        {icon && (
          <div style={{ flexShrink: 0 }}>
            <Image src={icon} width={96} height={96} alt="" aria-hidden="true" />
          </div>
        )}
      </div>
    </div>
  );
};

export default FormLayoutLpHeader;
