import React from "react";

import CommonModal from "..";
import ProductGroupsList from "./ProductGroupsList";

import style from "./style.module.css";

export default function ProductListModal({ show, handleClose }) {
  return (
    <CommonModal
      show={show}
      handleClose={handleClose}
      size="extraLarge"
      centered
      title="Products"
      headerVariant="simple"
      bodyClassName={style.modalBody}
      headerClassName={style.modalHeader}
      backgroundClose
    >
      <img
        src="/v4/policies-modal/modal-decor.svg"
        alt=""
        aria-hidden="true"
        className={style.decor}
      />
      <ProductGroupsList onItemClick={handleClose} />
    </CommonModal>
  );
}
