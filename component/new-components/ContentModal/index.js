import React from "react";
import Image from "next/image";
import { Modal } from "react-bootstrap";
import BackButton from "@/component/v3/FormElements/BackButton";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import useBootstrapModalScrollRecovery from "@/component/utils/useBootstrapModalScrollRecovery";
import style from "./style.module.css";
import ArrowLeft from "@/component/v3/Icons/ArrowLeft";

export default function ContentModal({
  show,
  handleClose,
  backButtonClick,
  size = 'lg',
  isScroll = false,
  title,
  description,
  modalClassName,
  bodyClassName,
  children,
  isPreviewModal = false,
  icon,
}) {
  useBootstrapModalScrollRecovery(show);

  return (
    <Modal
      show={show}
      onHide={handleClose}
      centered
      size={size}
      className={`${style.cntntMdlOuter} ${modalClassName || ""}`}
    >
      <Modal.Body
        className={`${style.cntntMdlBody} ${isPreviewModal && style.cntntPrvwMdlBody} ${bodyClassName || ""}`}
      >
        <div className={style.cntntMdlHdr}>
          <div className={style.cntntMdlTtl}>
            <div>
              {backButtonClick &&
                <BackButton
                  icon={<ArrowLeft />}
                  closeButton={true}
                  onClick={backButtonClick}
                  customClass="position-static"
                />
              }
              {icon &&
                <i className={style.cntntMdlIcon}>
                  <Image
                    src={icon}
                    width={56}
                    height={56}
                    alt={title}
                  />
                </i>
              }
              {title ? (
                <h3 className="font28-b text-secondary">{title}</h3>
              ) : null}
            </div>
            {handleClose &&
              <BackButton
                icon={<CrossIcon />}
                closeButton={true}
                onClick={handleClose}
                customClass="position-static"
              />
            }
          </div>
          {description ? (
            <p className="font18-m text-secondaryLight" dangerouslySetInnerHTML={{ __html: description }}></p>
          ) : null}
        </div>
        <div className={`${style.cntntMdlInfo} ${isScroll && style.contentScroll}`}>
          {children}
        </div>
      </Modal.Body>
    </Modal>
  );
}
