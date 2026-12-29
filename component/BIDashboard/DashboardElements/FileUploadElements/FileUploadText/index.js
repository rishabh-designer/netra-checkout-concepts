import React from "react";

import style from "./style.module.css";
import UploadIcon from "@/component/BIDashboard/Icons/IconUpload";
import { Col, Row } from "react-bootstrap";

export default function FileUploadText(props) {
  const {
    children,
    onChange,
    showText = true,
    title = "Upload",
    setDeclarationValue,
    declarationUploads,
    sumInsured,
    declarationValue,
    retry,
  } = props;

  const isValid = () =>
    sumInsured -
    declarationUploads?.reduce(
      (total, item) => total + item.declarationValue,
      0
    ) -
    declarationValue >=
    0;

  const handleInputChange = (event) => {
    setDeclarationValue(event.target.value);
  };

  return showText ? (
    <>
      <div className={`${style.fileUpldText}`}>
        <p>Click to upload xls</p>
        <h5>In order to upload, please enter your declaration value first</h5>
        <p>
          <span>choose xls, xlsx, csv, xlsm, xlsb</span>
        </p>
        <div className={`${style.fileInputBtnDiv}`}>
          <Row>
            <Col>
              <div className={`${style.fileInputField}`}>
                <label>Enter Declaration Value</label>
                <div
                  className={`${style.fileInputDiv} ${declarationValue ? style.fileInputFillDiv : null
                    }`}
                >
                  <input
                    type="number"
                    inputMode="numeric"
                    onWheel={(e) => e.currentTarget.blur()}
                    placeholder=""
                    value={declarationValue}
                    onChange={handleInputChange}
                  />
                  <span>INR</span>
                </div>
              </div>
              <div className={`${style.fileInputInfo}`}>
                <p>Please enter your total declaration value to upload</p>
              </div>
            </Col>
            <Col>
              <div className={`${style.fileInputField}`}>
                <label>Balance Sum Insured</label>
                <div className={`${style.fileInputDiv} `}>
                  <input
                    type="number"
                    inputMode="numeric"
                    onWheel={(e) => e.currentTarget.blur()}
                    placeholder=""
                    disabled
                    value={
                      sumInsured -
                      declarationUploads.reduce(
                        (total, item) => total + item.declarationValue,
                        0
                      ) -
                      declarationValue
                    }
                  />
                  <span>INR</span>
                </div>
              </div>
              <div className={`${style.fileInputInfo}`}>
                <p>Balance = Total SI - Declaration Value Submitted.</p>
                <p>
                  This Should be approved from back end to be visible at
                  client's dash board
                </p>
              </div>
            </Col>
          </Row>
          <div
            className={`${style.fileSlctBtn} ${declarationValue && isValid() ? null : style.inActive
              }`}
          >
            {declarationValue && isValid() ? (
              <label>
                <input type="file" onChange={onChange} />
                {title} <UploadIcon />
              </label>
            ) : (
              <label>
                {title} <UploadIcon />
              </label>
            )}
          </div>

          <div className={`${style.error} ${!isValid() ? `${style.showText}` : ""}`}>
            <p>The Total Declared Value has exceeded the Balance Sum Insured.</p>
          </div>
        </div>
        {children}
      </div>
    </>
  ) : (
    <>
      <div className={`${style.fileInputBtnDiv}`}>
        <div
          className={`${style.fileSlctBtn} ${declarationValue ? null : style.inActive
            }`}
          onClick={retry}
        >
          <label>
            {title} <UploadIcon />
          </label>
        </div>
      </div>
    </>
  );
}
