import Image from "next/image";

import { Row, Col } from "react-bootstrap";

import ButtonItem from "@/component/v3/Button";

import style from "./style.module.css";

export default function ModalBody(props) {
  const {
    title,
    form,
    fromClass,
    imageClass,
    imgType,
    imgSrc,
    description,
    error,
    children,
    btnTitle,
    btnVariant,
    handleFormClick,
    loading
  } = props;

  const isFullImage = imgType === "full";
  return (
    <>
      {form === true ? (
        <>
          <div className={style.cmmnMdlFrm}>
            <Row className={`g-4 ${isFullImage ? "align-items-center" : ""}`}>
              {isFullImage && (
                <Col lg={12}>
                  <div className={`${style.cmmnMdlMedia} ${imageClass}`}>
                    <Image
                      className={style.cmmnMdlImg}
                      src={imgSrc}
                      width={840}
                      height={472}
                      alt={title}
                      loading="lazy"
                    />
                  </div>
                </Col>
              )}
              <Col lg={6}>
                <div className={style.cmmnMdlLft}>
                  {!isFullImage && (
                    <div className={`${style.cmmnMdlMedia} ${imageClass}`}>
                      <Image
                        className={style.cmmnMdlImg}
                        src={imgSrc}
                        width={414}
                        height={303}
                        alt={title}
                        loading="lazy"
                      />
                    </div>
                  )}
                  <p className={`${isFullImage ? "p-0" : ""} ${error ? style.error : ""}`}>{error ? "All fields are required. Please fill all the fields before requesting a demo." : description}</p>
                </div>
              </Col>
              <Col lg={6}>
                <div className={`${style.cmmnMdlRght} ${fromClass} ${isFullImage ? "pt-0 pe-0" : ""}`}>
                  {children}
                </div>
              </Col>
            </Row>
          </div>
          <div className={style.cmmnMdlFtr}>
            <ButtonItem
              title={btnTitle ? btnTitle : "Request a Call"}
              variante={btnVariant ? btnVariant : "secondary"}
              size="medium"
              onClick={handleFormClick}
              className="w-auto"
              loading={loading}
            />
          </div>
        </>
      ) : (
        children
      )
      }
    </>
  );
}
