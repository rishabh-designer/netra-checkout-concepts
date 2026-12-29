import React, { useEffect, useState } from "react";

import { Modal, Row, Col, Tabs, Tab } from "react-bootstrap";

import ButtonItem from "@/component/BIDashboard/DashboardElements/ButtonItem";
import FileUploadCard from "@/component/BIDashboard/DashboardElements/FileUploadElements/FileUploadCard";
import FileUploadButtonRow from "@/component/BIDashboard/DashboardElements/FileUploadElements/FileUploadButtonRow";
import FileUploadButton from "@/component/BIDashboard/DashboardElements/FileUploadElements/FileUploadButton";
import FileUploadText from "@/component/BIDashboard/DashboardElements/FileUploadElements/FileUploadText";

import ArrowPrimaryIcon from "@/component/BIDashboard/Icons/IconArrowPrimary";
import UploadIcon from "@/component/BIDashboard/Icons/IconUpload";

import buttonStyle from "@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css";
import commonModal from "@/assets/css/commonModal.module.css";
import fileUploadTabs from "@/assets/css/fileUploadTabs.module.css";
import { Form } from "react-bootstrap";
import {
  updateUserPolicy,
  updateUserPolicyFile,
} from "@/services/clientService";
import dayjs from "dayjs";

const monthly = [
  { declarationPeriod: "1st Month" },
  { declarationPeriod: "2nd Month" },
  { declarationPeriod: "3rd Month" },
  { declarationPeriod: "4th Month" },
  { declarationPeriod: "5th Month" },
  { declarationPeriod: "6th Month" },
  { declarationPeriod: "7th Month" },
  { declarationPeriod: "8th Month" },
  { declarationPeriod: "9th Month" },
  { declarationPeriod: "10th Month" },
  { declarationPeriod: "11th Month" },
  { declarationPeriod: "12th Month" },
];

const quarterly = [
  { declarationPeriod: "1st quarter" },
  { declarationPeriod: "2nd quarter" },
  { declarationPeriod: "3rd quarter" },
  { declarationPeriod: "4th quarter" },
];

const halfYearly = [
  { declarationPeriod: "1st half" },
  { declarationPeriod: "2nd half" },
];

export default function DeclarationModal(props) {
  const {
    id,
    show,
    children,
    handleClose,
    declarationType,
    sumInsured,
    declarationUploads,
    policyStartDate,
    showDeclarationUpload,
    DownloadDeclarationTemplate,
  } = props;
  const [inValidType, setInvalidType] = useState(false);
  const [isSuccessFileUpload, setIsSuccessFileUpload] = useState(false);
  const [file, setFile] = useState(null);
  const [declarationValue, setDeclarationValue] = useState("");
  const [declarationPeriod, setDeclarationPeriod] = useState(
    showDeclarationUpload
  );

  useEffect(() => {
    if (showDeclarationUpload?.declarationPeriod)
      setDeclarationPeriod(showDeclarationUpload);
  }, [showDeclarationUpload?.declarationPeriod]);

  const handleFileUploadChange = async ({ imageUrl }) => {
    let body = {
      declarationUploads: [
        {
          // ...showDeclarationUpload,
          ...declarationPeriod,
          declarationValue,
          file: imageUrl,
        },
      ],
    };
    const res = await updateUserPolicy({ id, body });
    setIsSuccessFileUpload(true);
  };

  const handleFileUpload = async (event) => {
    if (event.target.files?.length) {
      if (event.target.files[0].name.match(`^.*\.(xls|xlsx|csv|xlsm|xlsb)$`)) {
        setInvalidType(false);
        const formData = new FormData();
        formData.append("file", event.target.files[0]);
        formData.append("companyId", props.companyDetails.id);
        formData.append("productId", props.product_data.id);
        formData.append("fieldName", "declaration");
        const res = await updateUserPolicyFile(formData);
        handleFileUploadChange(res);
      } else {
        setInvalidType(true);
      }
    }
  };

  function toCamelCase(str) {
    if (!str) return str;
    return str[0].toUpperCase() + str.slice(1);
  }

  return (
    <>
      <Modal
        show={show}
        size="lg"
        onHide={() => {
          setIsSuccessFileUpload(false);
          setInvalidType(false);
          handleClose();
        }}
        centered
        backdrop="static"
        keyboard={false}
        className={commonModal.commonMdlOuter}
      >
        {/* <Modal.Header closeButton></Modal.Header> */}
        <Modal.Body className={commonModal.commonMdlBody}>
          <Row className="g-3 g-xl-4 g-xxl-5 justify-content-between">
            <Col lg={12} xl={12}>
              <div className={`${commonModal.dclrtnMdlRght}`}>
                {!inValidType && !isSuccessFileUpload && (
                  <FileUploadCard
                    title="Add Your Declaration"
                    description=""
                    DownloadDeclarationTemplate={DownloadDeclarationTemplate}
                  >
                    <Tabs
                      defaultActiveKey={toCamelCase(declarationType)}
                      id="fileUploadTabs"
                      className={`${fileUploadTabs.fileUploadTabs} fileUploadTabs`}
                    >
                      <Tab
                        eventKey={toCamelCase(declarationType)}
                        title={toCamelCase(declarationType)}
                      >
                        {showDeclarationUpload && (
                          <FileUploadButtonRow>
                            {declarationType === "monthly" &&
                              monthly.map((declaration, index) => (
                                <FileUploadButton
                                  key={index}
                                  title={declaration.declarationPeriod}
                                  onClick={() => {
                                    if (
                                      !declarationUploads.some(
                                        (item) =>
                                          item.declarationPeriod ===
                                            declaration.declarationPeriod &&
                                          item.file
                                      )
                                    )
                                      setDeclarationPeriod(
                                        declarationUploads.filter(
                                          (item) =>
                                            item.declarationPeriod ===
                                            declaration.declarationPeriod
                                        )[0]
                                      );
                                  }}
                                  status={
                                    declarationUploads.some(
                                      (item) =>
                                        item.declarationPeriod ===
                                          declaration.declarationPeriod &&
                                        item.file
                                    )
                                      ? "filled"
                                      : declarationPeriod?.declarationPeriod ==
                                        declaration.declarationPeriod
                                      ? "active"
                                      : ""
                                  }
                                />
                              ))}
                            {declarationType === "quarterly" &&
                              quarterly.map((declaration, index) => (
                                <FileUploadButton
                                  key={index}
                                  title={declaration.declarationPeriod}
                                  onClick={() => {
                                    if (
                                      !declarationUploads.some(
                                        (item) =>
                                          item.declarationPeriod ===
                                            declaration.declarationPeriod &&
                                          item.file
                                      )
                                    )
                                      setDeclarationPeriod(
                                        declarationUploads.filter(
                                          (item) =>
                                            item.declarationPeriod ===
                                            declaration.declarationPeriod
                                        )[0]
                                      );
                                  }}
                                  status={
                                    declarationUploads.some(
                                      (item) =>
                                        item.declarationPeriod ===
                                          declaration.declarationPeriod &&
                                        item.file
                                    )
                                      ? "filled"
                                      : declarationPeriod?.declarationPeriod ==
                                        declaration.declarationPeriod
                                      ? "active"
                                      : ""
                                  }
                                />
                              ))}
                            {declarationType === "half-yearly" &&
                              halfYearly.map((declaration, index) => (
                                <FileUploadButton
                                  key={index}
                                  title={declaration.declarationPeriod}
                                  onClick={() => {
                                    if (
                                      !declarationUploads.some(
                                        (item) =>
                                          item.declarationPeriod ===
                                            declaration.declarationPeriod &&
                                          item.file
                                      )
                                    )
                                      setDeclarationPeriod(
                                        declarationUploads.filter(
                                          (item) =>
                                            item.declarationPeriod ===
                                            declaration.declarationPeriod
                                        )[0]
                                      );
                                  }}
                                  status={
                                    declarationUploads.some(
                                      (item) =>
                                        item.declarationPeriod ===
                                          declaration.declarationPeriod &&
                                        item.file
                                    )
                                      ? "filled"
                                      : declarationPeriod?.declarationPeriod ==
                                        declaration.declarationPeriod
                                      ? "active"
                                      : ""
                                  }
                                />
                              ))}
                          </FileUploadButtonRow>
                        )}
                      </Tab>
                    </Tabs>
                    <FileUploadText
                      sumInsured={sumInsured}
                      declarationUploads={declarationUploads}
                      declarationValue={declarationValue}
                      setDeclarationValue={setDeclarationValue}
                      onChange={handleFileUpload}
                    ></FileUploadText>
                  </FileUploadCard>
                )}
                {!inValidType &&
                  isSuccessFileUpload &&
                  showDeclarationUpload && (
                    <FileUploadCard
                      title="Your Declaration Uploaded!"
                      description="You have successfully uploaded your declaration!"
                      typeOfDeclaration={declarationType}
                      uploadedFor={showDeclarationUpload?.declarationPeriod}
                      fileName={file?.name}
                      valueOfDeclaration={declarationValue}
                      uploadTime={dayjs().format("DD MMM,YYYY")}
                      status="sucess"
                    ></FileUploadCard>
                  )}

                {inValidType && (
                  <FileUploadCard
                    title="File Not Supported"
                    description="Your file was not uploaded because it is not in a proper format. Please ensure you upload the file in xls, xlsx, csv, xlsm, or xlsb."
                    fileName={file?.name}
                    status="error"
                  >
                    <FileUploadText
                      showText={false}
                      title="Try Uploading Again"
                      onChange={handleFileUpload}
                      retry={() => setInvalidType(false)}
                      declarationValue={declarationValue}
                      setDeclarationValue={setDeclarationValue}
                    ></FileUploadText>
                  </FileUploadCard>
                )}
              </div>
              <Row>
                <Col></Col>
                <Col lg={"auto"}>
                  <ButtonItem
                    title="Close"
                    type="button"
                    customClass={`mt-3 ${buttonStyle.minWidth} ${buttonStyle.btnBorder} ${buttonStyle.border2} ${buttonStyle.btnBig}`}
                    onClick={() => handleClose(isSuccessFileUpload)}
                  />
                </Col>
              </Row>
            </Col>
          </Row>
        </Modal.Body>
      </Modal>
    </>
  );
}
