import React from "react";

import { Modal } from "react-bootstrap";

import CrossIcon from "@/component/v4/Icons/CrossIcon";
import useBootstrapModalScrollRecovery from "@/component/utils/useBootstrapModalScrollRecovery";

import style from "./style.module.css";

export default function CommonModal(props) {
  const {
    show,
    backgroundClose,
    handleClose,
    centered,
    icon,
    title,
    children,
    size,
    headerVariant,
    bodyClassName,
    headerClassName,
  } = props;

  useBootstrapModalScrollRecovery(show);

  const isSimple = headerVariant === "simple";

  return (
    <Modal
      show={show}
      onHide={backgroundClose ? handleClose : undefined}
      centered={centered}
      className={`${style.cmmnMdlOuter} ${size === "extraLarge" && style.cmmnMdlExtrLrgOuter} ${isSimple ? style.cmmnMdlSimple : ""}`}
    >
      <Modal.Body className={`${style.cmmnMdlBody} ${bodyClassName || ""}`}>
        <div className={`${style.cmmnMdlHdr} ${isSimple ? style.cmmnMdlHdrSimple : ""} ${headerClassName || ""}`}>
          <h4>
            {!isSimple && <i>{icon}</i>} {title}
          </h4>
          <button
            type="button"
            onClick={handleClose}
            className={style.mdlCloseIcon}
            aria-label="Close"
          >
            <CrossIcon />
          </button>
        </div>
        <div className={style.cmmnMdlCntnt}>
          {children}
        </div>
      </Modal.Body>
    </Modal>
  );
}
