import React, { Children } from "react";

import { Modal } from "react-bootstrap";

import style from "./style.module.css";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import BackButton from "../../FormElements/BackButton";
import CrossIcon from "@/component/v4/Icons/CrossIcon";

export default function SuccessModal(props) {
  const { show, handleClose, heading, headingColor, description, descriptionColor, imageURL, isShield = false, children, footer } = props;
  return (
    <Modal show={show} centered className={style.sucssMdlOuter}>
      <Modal.Body>
        <div className={style.sucssMdlBody}>
          {handleClose &&
            <div className="d-flex justify-content-end mb-2">
              <BackButton
                icon={<CrossIcon />}
                closeButton={true}
                onClick={handleClose}
                customClass="position-static"
              />
            </div>
          }
          {heading && (
            <h3
              className="font28-b mb-0 text-start"
              style={headingColor ? { color: headingColor } : undefined}
              dangerouslySetInnerHTML={{ __html: heading }}
            />
          )}
          {description && (
            <p
              className="font18-m text-secondaryLight mt-2 mb-0 text-start"
              style={descriptionColor ? { color: descriptionColor } : undefined}
              dangerouslySetInnerHTML={{ __html: description }}
            />
          )}
          {children}
          {imageURL &&
            <Image
              src={
                /^(https?:)?\/\//.test(imageURL) || imageURL.startsWith("/")
                  ? imageURL
                  : `https://${NEXT_IMAGE_BASE_URL}/2026/common/modal/${imageURL}`
              }
              width={475}
              height={247}
              alt={heading}
              loading="lazy"
              fetchPriority="low"
              className={`${style.successImage} mt-4`}
            />
          }
          {isShield &&
            <div className={style.successShieldDiv}>
              <div className={style.successShieldIcon}>
                <i>
                  <Image
                    src={`https://${NEXT_IMAGE_BASE_URL}/2026/common/modal/Shield.webp`}
                    width={80}
                    height={80}
                    alt="Shield Icon"
                  />
                </i>
              </div>
            </div>
          }
        </div>
        {footer &&
          <div className={style.sucssMdlFtr}>
            {footer}
          </div>
        }
      </Modal.Body>
    </Modal>
  );
}
