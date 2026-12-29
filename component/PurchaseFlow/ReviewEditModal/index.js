import React, { Children } from "react";

import { Offcanvas } from "react-bootstrap";

import BackButton from "@/component/v3/FormElements/BackButton";

import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

import style from "./style.module.css";

export default function ReviewEditModal(props) {
  const { handleClose, show, title, children, footerButton } = props;

  return (
    <Offcanvas
      show={show}
      onHide={handleClose}
      placement="end"
      className={style.offcanvasOuterDiv}
    >
      <Offcanvas.Header className={`${style.offcanvasHeaderDiv}`}>
        <div className={`${style.offcanvasHeader}`}>
          <BackButton
            icon={<ArrowLeft />}
            closeButton={true}
            onClick={handleClose}
            customClass={`position-static ${style.headerCloseBtn}`}
          />
          <h3 className="font28-eb text-secondary">
            {title || "Edit Details"}
          </h3>
        </div>
      </Offcanvas.Header>
      <Offcanvas.Body className={`${style.offcanvasBodyDiv}`}>
        <div className={`${style.offcanvasBody}`}>{children}</div>
      </Offcanvas.Body>
      {footerButton}
    </Offcanvas>
  );
}
