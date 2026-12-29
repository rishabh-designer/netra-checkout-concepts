import React from "react";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import ArrowPrimaryIcon from "@/component/BIDashboard/Icons/IconArrowPrimary";
import ButtonItem from "@/component/BIDashboard/DashboardElements/ButtonItem";
import buttonStyle from "@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css";

import style from "./style.module.css";
import { Col, Row } from "react-bootstrap";

export default function FileUploadCard(props) {
  const {
    title,
    typeOfDeclaration,
    uploadedFor,
    fileName,
    valueOfDeclaration,
    uploadTime,
    description,
    status,
    children,
    DownloadDeclarationTemplate,
  } = props;

  return (
    <>
      <div
        className={`${style.fileUpldCol} ${
          status === "sucess" ? style.fileUpldSuccessCol : ""
        } ${status === "error" ? style.fileUpldErrorCol : ""}`}
      >
        <Row>
          <Col>
            <div className={style.fileUpldHdr}>
              <h4>
                <i>
                  <Image
                    src={`https://${NEXT_IMAGE_BASE_URL}/icons/excel_icon.png`}
                    width={40}
                    height={37}
                    alt="Excel Icon"
                  />
                </i>{" "}
                {title}
              </h4>
              <p>{description}</p>
            </div>
          </Col>
          <Col lg={"auto"}></Col>
        </Row>
        <div className={style.fileUpldBody}>
          {typeOfDeclaration ? (
            <div className={style.fileUpldInfo}>
              <p>Declaration Type</p>
              <h6>{typeOfDeclaration}</h6>
            </div>
          ) : null}
          {uploadedFor ? (
            <div className={style.fileUpldInfo}>
              <p>Uploaded for</p>
              <h6>{uploadedFor}</h6>
            </div>
          ) : null}
          {fileName ? (
            <div className={style.fileUpldInfo}>
              <p>File Name</p>
              <h6>{fileName}</h6>
            </div>
          ) : null}
          {valueOfDeclaration ? (
            <div className={style.fileUpldInfo}>
              <p>Declaration Value</p>
              <h6>{valueOfDeclaration}</h6>
            </div>
          ) : null}
          {uploadTime ? (
            <div className={style.fileUpldInfo}>
              <p>Upload Time</p>
              <h6>{uploadTime}</h6>
            </div>
          ) : null}
          {children}
        </div>
      </div>
    </>
  );
}
