import React, { useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductBannerForm from "@/component/v3/ProductElements/ProductBannerForm";
import L1QuestionForm from "@/component/L1QuestionForm";

/** Product page lead form: contact details + OTP, then the L1 questions (?step=2 opens on the questions). */
export default function ProductLeadForm({
  icon,
  showBadge = false,
  isEmailFieldHide = false,
  isEmailOptional = false,
  isLp = false,
}) {
  const searchParams = useSearchParams();
  const [showL1Question, setShowL1Question] = useState(
    searchParams.get("step") == "2"
  );

  return showL1Question ? (
    <L1QuestionForm
      setShowL1Question={setShowL1Question}
      showBadge={showBadge}
      showPaperBadge={!showBadge}
      enableMixpanelTracking
    />
  ) : (
    <ProductBannerForm
      setShowL1Question={setShowL1Question}
      showBadge={showBadge}
      showPaperBadge={!showBadge}
      isEmailFieldHide={isEmailFieldHide}
      isEmailOptional={isEmailOptional}
      icon={icon}
      isLp={isLp}
    />
  );
}
