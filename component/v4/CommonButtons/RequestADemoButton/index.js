import React, { useState } from "react";

import ButtonItem from "@/component/v3/Button";
import RequestDemoModal from "@/component/v4/CommonModal/RequestDemoModal";

export default function RequestADemoButton({ title, variant, rightIcon, gap, size, className }) {
  const [showRequestADemo, setShowRequestADemo] = useState(false);

  const handleCloseRequestADemo = () => setShowRequestADemo(false);
  const handleShowRequestADemo = () => setShowRequestADemo(true);

  return (
    <>
      <ButtonItem
        title={title ? title : "Book a Call"}
        variante={variant}
        rightIcon={rightIcon}
        size={size}
        gap={gap}
        onClick={handleShowRequestADemo}
        className={className}
      />
      <RequestDemoModal
        show={showRequestADemo}
        handleClose={handleCloseRequestADemo}
      />
    </>
  );
}