import React, { useState } from "react";

import ButtonItem from "@/component/v3/Button";
import ProductListModal from "@/component/v4/CommonModal/ProductListModal";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

export default function PolicyInMinutesButton({ className }) {
  const [showProductList, setShowProductList] = useState(false);

  const handleShowProductList = () => setShowProductList(true);
  const handleCloseProductList = () => setShowProductList(false);

  return (
    <>
      <ButtonItem
        title="Buy Policy In Minutes"
        rightIcon={<ArrowRight />}
        variante="secondary"
        size="big"
        gap="large"
        onClick={handleShowProductList}
        className={className}
      />
      <ProductListModal
        show={showProductList}
        handleClose={handleCloseProductList}
      />
    </>
  );
}