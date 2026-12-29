import React from "react";

import { Modal } from "react-bootstrap";

import BackButton from "@/component/v3/FormElements/BackButton";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import useBootstrapModalScrollRecovery from "@/component/utils/useBootstrapModalScrollRecovery";

import style from "./style.module.css";

export default function EditProfileModal(props) {
  const { show, handleClose, handleBack, title, description, children } = props;
  useBootstrapModalScrollRecovery(show);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      className={style.edtPrflMdlOuter}
    >
      <Modal.Body className={style.edtPrflMdlBody}>
        {handleBack ? (
          <BackButton
            icon={<ArrowLeft />}
            closeButton={true}
            onClick={handleBack}
            customClass={style.edtPrflMdlBackBtn}
          />
        ) : null}
        <span
          onClick={handleClose}
          className={style.edtPrflMdlCloseBtn}
        >
          <CrossIcon />
        </span>
        <div className={style.edtPrflMdlCntnt}>
          <div className={style.edtPrflMdlHdr}>
            <h3 className="font28-b">{title}</h3>
            <p className="font16-m text-secondaryLight">{description}</p>
          </div>
          <div className={style.edtPrflMdlFrmOuter}>
            {children}
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
}
