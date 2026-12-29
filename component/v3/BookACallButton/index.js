import React, { useState } from "react";

import ButtonItem from "@/component/v3/Button";
import ConsultationModal from "@/component/v3/Modal/ConsultationModal";

export default function BookACallButton({ title, variant, rightIcon, gap, size, className }) {
  const [showConsultation, setShowConsultation] = useState(false);

  const handleCloseConsultation = () => setShowConsultation(false);
  const handleShowConsultation = () => setShowConsultation(true);

  return (
    <>
      <ButtonItem
        title={title ? title : "Book a Call"}
        variante={variant}
        rightIcon={rightIcon}
        size={size}
        gap={gap}
        onClick={handleShowConsultation}
        className={className}
      />
      <ConsultationModal
        show={showConsultation}
        handleClose={handleCloseConsultation}
      />
    </>
  );
}
