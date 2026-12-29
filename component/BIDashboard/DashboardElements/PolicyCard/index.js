import React, { useContext, useState } from "react";
import { useRouter } from "next/router";
import Image from "next/image";

import { Row, Col, Dropdown } from "react-bootstrap";

import copy from "copy-to-clipboard";

import ButtonItem from "@/component/BIDashboard/DashboardElements/ButtonItem";
import GetHelp from "@/component/BIDashboard/DashboardElements/GetHelp";
import DeclarationModal from "@/component/BIDashboard/DashboardElements/Modal/DeclarationModal";
import CertificateModal from "@/component/BIDashboard/DashboardElements/Modal/CertificateModal";
import CertificateRadio from "@/component/BIDashboard/DashboardElements/CertificateRadio";

import DropdownArrowIcon from "@/component/BIDashboard/Icons/IconDropdownArrow";
import TooltipIcon from "@/component/BIDashboard/Icons/IconTooltip";
import CopyIcon from "@/component/BIDashboard/Icons/IconCopy";
import UploadIcon from "@/component/BIDashboard/Icons/IconUpload";
import ClockIcon from "@/component/BIDashboard/Icons/IconClock";
import DownloadIcon from "@/component/BIDashboard/Icons/IconDownload";

import style from "./style.module.css";
import buttonStyle from "@/component/BIDashboard/DashboardElements/ButtonItem/style.module.css";
import downloadStyle from "@/assets/css/downloadDropdown.module.css";
import {
  getFileFromUrl,
  hasPermission,
  numberWithCommas,
  PERMISSION,
  PF_STATUS,
  popupOpenWithCheckingPermission,
} from "@/utils";
import { getPolicyWordings } from "@/services/productService";
import { downloadFile } from "@/services/dashboardService";
import StateContext from "@/StateContext";
import { toast } from "react-toastify";

export default function PolicyCard(props) {
  const {
    id,
    companyName,
    icon,
    title,
    statusType,
    expireDays,
    insurerLogo,
    insurerName,
    productGroupName,
    sumInsured,
    valueOfSumInsured,
    policyPremium,
    policyNumber,
    policyPeriod,
    declarationType,
    declarationUploads,
    valueOfDecalration,
    statusOfDecalration,
    showDeclarationUpload,
    valueOfCD,
    statusOfCD = "normal",
    children,
    proposalForm,
    mandateLetter,
    policyCopy,
    riskLetter,
    certificate,
    taxInvoice,
    policyStartDate,
    reloadPage,
    limitOfLiability,
    productId,
    insurerId,
    proposal_form_details,
    gstFile,
    panCard,
    aadharCard,
    quoteFiles,
    additionalDocuments,
    oldPolicies,
    setShowPermissionModal,
  } = props;

  const { currentCompanyPermission } = useContext(StateContext);
  const router = useRouter();

  const [endorsingCopies, setEndorsingCopies] = useState([]);

  const [isActive, setActive] = useState(true);
  const handleClick = () => {
    setActive(!isActive);
  };

  const [copyText, setCopyText] = useState("");

  const handleCopyText = (e) => {
    setCopyText(e.target.value);
  };

  const copyToClipboard = () => {
    copy(policyNumber);
    //alert(`You have copied policy number "${policyNumber}"`);
  };

  useState(() => {
    let arr = props.policyRequests.reduce((prv, curr) => {
      return [...prv, ...curr.endorsingCopies];
    }, []);
    setEndorsingCopies(arr);
  }, [props.policyRequests]);

  const [showDeclaration, setShowDeclaration] = useState(false);
  const handleCloseDeclaration = () => {
    reloadPage();
    setShowDeclaration(false);
  };
  const handleShowDeclaration = () => {
    if (
      !hasPermission(
        currentCompanyPermission,
        PERMISSION.WRITE_MARINE_DECLARATION
      )
    ) {
      setShowPermissionModal(true);
      return;
    }
    setShowDeclaration(true);
  };

  const goToRequestsPage = () => {
    router.push("/dashboard/requests");
  };

  const [showEndorsement, setShowEndorsement] = useState(false);
  const handleCloseEndorsement = () => {
    setEndorsementRadioValue(null);
    setShowEndorsement(false);
  };
  const handleShowEndorsement = () => setShowEndorsement(true);

  const [showCertificate, setShowCertificate] = useState(false);
  const handleCloseCertificate = () => setShowCertificate(false);
  const handleShowCertificate = () => setShowCertificate(true);

  const [endorsementRadioValue, setEndorsementRadioValue] = useState(null);
  const handleChangeEndorsementRadio = (data) => {
    downloadFile(data.file).then((res) => {
      setEndorsementRadioValue({ file: res.imageUrl });
    });
  };

  const [certificateRadioValue, setCertificateRadioValue] = useState();
  const handleChangeCertificateRadio = (event) => {
    setCertificateRadioValue(event.target.value);
  };

  const DownloadDeclarationTemplate = async () => {
    const data = await getPolicyWordings({
      productId: productId,
      insurerId: insurerId,
    }).then((res) => res.json());
    if (data?.declarationTemplate) {
      downloadFile(data?.declarationTemplate).then((res) =>
        popupOpenWithCheckingPermission(res.imageUrl, "_blank")
      );
    } else {
      toast.error("Declaration Template not available.");
    }
  };

  function toCamelCase(str) {
    if (!str) return str;
    return str[0].toUpperCase() + str.slice(1);
  }

  return (
    <>
      <div
        className={`${style.policyCardCol} ${
          statusType == "expired" ? style.expirePolicyCardCol : ""
        }`}
      >
        <div className={`${style.policyCardTtl}`} onClick={handleClick}>
          <div className={`${style.insurerLogo}`}>
            {insurerLogo && (
              <Image
                className={`${style.insurerLogoIcon}`}
                src={insurerLogo}
                width={180}
                height={30}
                alt={insurerName}
              />
            )}
          </div>
          <div
            className={`${style.policyStatus} ${
              statusType == "pending" ||
              statusType == "expiring" ||
              statusType == "confirm"
                ? style.activeStatus
                : ""
            } ${statusType == "expired" ? style.expiredStatus : ""}`}
          >
            {statusType === "pending" ||
            statusType === "expiring" ||
            statusType === "confirm" ? (
              <span>Active</span>
            ) : null}
            {statusType === "expired" ? <span>Renew Overdue</span> : null}
          </div>
          <div className={`d-md-flex align-items-start ${style.policyTitle}`}>
            <span
              className={`d-none me-2 ${style.policyCardArrow} ${
                !isActive ? style.active : ""
              }`}
            >
              <DropdownArrowIcon />
            </span>
            <div className={`d-flex gap-2 align-items-start`}>
              {icon && (
                <span>
                  <i>
                    <Image
                      className={`${style.policyLogoIcon}`}
                      src={icon}
                      width={40}
                      height={40}
                      alt={title}
                    />
                  </i>
                </span>
              )}
              <div>
                <h3>{title}</h3>
                <h4>{companyName}</h4>
              </div>
            </div>
          </div>
        </div>
        <div
          className={`${style.mblPolicyCardInfo} ${
            !isActive ? style.show : ""
          }`}
        >
          <div
            className={`d-flex gap-2 align-items-start justify-content-between`}
          >
            {productGroupName ? (
              <div
                className={`${style.policyCardCat} ${
                  productGroupName == "Liability Insurance"
                    ? style.liabilityCat
                    : null
                } ${
                  productGroupName == "Asset Insurance" ? style.assetCat : null
                } ${
                  productGroupName == "Marine Insurance"
                    ? style.marineCat
                    : null
                }`}
              >
                {productGroupName}
              </div>
            ) : null}
            <div
              className={`${style.policyStatusTtl} ${
                statusType == "pending" ? style.pendingStatus : ""
              } ${statusType == "expiring" ? style.expiringStatus : ""} ${
                statusType == "confirm" ? style.confirmStatus : ""
              }`}
            >
              {statusType == "pending" ? (
                <span>Policy Under Issuance</span>
              ) : statusType === "expiring" ? (
                <span>
                  Policy expires in{" "}
                  {(
                    (new Date(expireDays) - new Date()) /
                    (24 * 60 * 60 * 1000)
                  ).toFixed(0)}{" "}
                  days
                </span>
              ) : null}
              {statusType === "confirm" ? <span>Policy Issued</span> : null}
            </div>
          </div>
          <hr className="my-3" />
          <div className={`${style.policyCardList}`}>
            <Row className="align-items-end mb-2">
              <Col xs={6}>
                <ul>
                  <li>
                    <p>
                      <strong>
                        {"₹ "}
                        {numberWithCommas(policyPremium)}
                      </strong>{" "}
                      Policy Premium
                    </p>
                  </li>
                </ul>
              </Col>
              {((props.productGroupName === "Liability Insurance" &&
                limitOfLiability) ||
                (props.productGroupName != "Liability Insurance" &&
                  sumInsured)) && (
                <Col xs={6}>
                  <ul>
                    <li>
                      <p>
                        <strong>
                          {"₹ "}
                          {props.productGroupName === "Liability Insurance"
                            ? numberWithCommas(limitOfLiability)
                            : numberWithCommas(sumInsured)}
                          {/* <i>
                            {" "}
                            <TooltipIcon />{" "}
                            <em>
                              {"₹ "}
                              {props.productGroupName === "Liability Insurance"
                                ? numberWithCommas(limitOfLiability)
                                : numberWithCommas(sumInsured)}
                            </em>
                          </i> */}
                        </strong>
                        {props.productGroupName === "Liability Insurance"
                          ? "Limit of Liability"
                          : "Sum Insured"}
                      </p>
                    </li>
                  </ul>
                </Col>
              )}
            </Row>

            <Row className="align-items-end mb-2">
              <Col xs={6}>
                <ul>
                  {declarationType && productGroupName == "Marine Insurance" ? (
                    <li>
                      <p>
                        <strong>{toCamelCase(declarationType)}</strong>{" "}
                        Declaration
                      </p>
                    </li>
                  ) : null}
                </ul>
              </Col>
              <Col xs={6}>
                <ul>
                  {/* Balance Sum Insured  */}
                  {valueOfCD && productGroupName === "Marine Insurance" ? (
                    <li>
                      {statusOfCD === "normal" ? (
                        <>
                          <p>
                            <strong
                              className={`${
                                statusOfDecalration === "true"
                                  ? style.redText
                                  : null
                              }`}
                            >
                              {"₹ "}
                              {numberWithCommas(valueOfCD)}
                            </strong>
                            Balance SI{" "}
                            {/* <i>
                              <TooltipIcon />
                              <em>{"Balance Sum Insured"}</em>
                            </i> */}
                          </p>
                        </>
                      ) : null}
                      {statusOfCD === "topup" ? (
                        <>
                          <p>
                            <strong className={`${style.redText}`}>
                              ₹{valueOfCD}
                            </strong>
                            Your Balance SI is under 20% of total sum insured
                          </p>
                          <ButtonItem
                            title="Top-up Now"
                            type="button"
                            iconPosition="right"
                            customClass={`m-0 mt-2 ${buttonStyle.btnBlue} ${buttonStyle.btnDashCard} ${buttonStyle.minWidth}`}
                            onClick={goToRequestsPage}
                          >
                            <ClockIcon />
                          </ButtonItem>
                        </>
                      ) : null}
                      {statusOfCD === "pending" ? (
                        <>
                          <p>
                            <strong className={`${style.grayText}`}>
                              ₹{valueOfCD}
                            </strong>{" "}
                            You have requested a Topup on your Balance SI
                          </p>
                          <ButtonItem
                            title="Check Status"
                            type="button"
                            iconPosition="right"
                            customClass={`m-0 mt-2 ${buttonStyle.btnSky} ${buttonStyle.btnDashCard} ${buttonStyle.minWidth}`}
                            onClick={goToRequestsPage}
                          >
                            <ClockIcon />
                          </ButtonItem>
                        </>
                      ) : null}
                      {statusOfCD === "success" ? (
                        <>
                          <p>
                            <strong className={`${style.greenText}`}>
                              ₹{valueOfCD}
                            </strong>{" "}
                            Your top up request for is now live!
                          </p>
                        </>
                      ) : null}
                    </li>
                  ) : null}
                </ul>
              </Col>
            </Row>
            <Row className="align-items-end mb-2">
              <Col xs={6}>
                <ul>
                  <li>
                    <p>
                      <strong className={`${style.policyDate}`}>
                        {policyPeriod}
                      </strong>{" "}
                      Policy Period
                    </p>
                  </li>
                </ul>
              </Col>
              <Col xs={6}>
                <ul>
                  {policyNumber ? (
                    <li>
                      <p>
                        <strong>
                          {policyNumber}{" "}
                          <span onClick={copyToClipboard}>
                            <CopyIcon />
                          </span>
                        </strong>{" "}
                        Policy Number
                      </p>
                      <input
                        type="hidden"
                        value={copyText}
                        onChange={handleCopyText}
                      />
                    </li>
                  ) : (
                    <li></li>
                  )}
                </ul>
              </Col>
            </Row>
          </div>
          {showDeclarationUpload ? (
            <div className={`${style.policyCardUpld}`}>
              <hr className="mt-0 mb-3" />
              <p>Its time to upload your declaration value</p>
              <ButtonItem
                title="Upload"
                type="button"
                iconPosition="right"
                customClass={`m-0 mt-2 w-100 ${buttonStyle.btnBlue} ${buttonStyle.btnDashCard}`}
                onClick={handleShowDeclaration}
              >
                <UploadIcon />
              </ButtonItem>
            </div>
          ) : null}

          {!mandateLetter &&
          !proposalForm &&
          !riskLetter &&
          !policyCopy &&
          !taxInvoice &&
          !certificate &&
          !gstFile &&
          !panCard &&
          !aadharCard &&
          quoteFiles?.length == 0 &&
          additionalDocuments?.length == 0 &&
          oldPolicies?.length == 0 &&
          endorsingCopies?.length == 0 ? (
            <div className={`${style.policyCardDwnload}`}>
              <hr className="mt-0 mb-3" />
              <Row className="g-3">
                <Col>
                  <Dropdown
                    className={`dwnldDropdown ${downloadStyle.dwnldDropdown} ${downloadStyle.dwnldDropdownExpired}`}
                  >
                    <Dropdown.Toggle
                      variant=""
                      disabled
                      id="dropdown-download"
                      className={`${downloadStyle.dwnldDropButton}`}
                    >
                      <DownloadIcon /> Download Unavailable
                    </Dropdown.Toggle>
                  </Dropdown>
                </Col>
              </Row>
            </div>
          ) : mandateLetter ||
            proposalForm ||
            riskLetter ||
            policyCopy ||
            taxInvoice ||
            certificate ||
            gstFile ||
            panCard ||
            aadharCard ||
            quoteFiles?.length !== 0 ||
            additionalDocuments?.length !== 0 ||
            oldPolicies?.length !== 0 ||
            endorsingCopies?.length != 0 ? (
            <div className={`${style.policyCardDwnload}`}>
              <hr className="mt-0 mb-3" />
              <Row className="g-3">
                <Col>
                  <Dropdown
                    className={`dwnldDropdown ${downloadStyle.dwnldDropdown}`}
                  >
                    <Dropdown.Toggle
                      variant=""
                      id="dropdown-download"
                      className={`${downloadStyle.dwnldDropButton}`}
                    >
                      <DownloadIcon /> Download
                    </Dropdown.Toggle>
                    <Dropdown.Menu className={`${downloadStyle.dwnldDropMenu}`}>
                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_MANDATE_LETTER_FILE
                      ) &&
                        mandateLetter && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(mandateLetter).then((res) =>
                                popupOpenWithCheckingPermission(res.imageUrl)
                              )
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Mandate letter
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_PROPOSAL_FILE
                      ) &&
                        proposalForm &&
                        proposal_form_details?.status == PF_STATUS.SIGNED && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(proposalForm).then((res) =>
                                popupOpenWithCheckingPermission(
                                  res.imageUrl,
                                  "_blank"
                                )
                              )
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Proposal Form
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_RISK_HELD_LETTER
                      ) &&
                        riskLetter && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(riskLetter).then((res) =>
                                popupOpenWithCheckingPermission(res.imageUrl)
                              )
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Risk Held Letter
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_POLICY_FILE
                      ) &&
                        policyCopy && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(policyCopy).then((res) =>
                                popupOpenWithCheckingPermission(res.imageUrl)
                              )
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Policy Copy
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_TAX_INVOICE_FILE
                      ) &&
                        taxInvoice && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(taxInvoice).then((res) =>
                                popupOpenWithCheckingPermission(res.imageUrl)
                              )
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Tax Invoice
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_ENDORSEMENT_COPY_FILE
                      ) && endorsingCopies?.length ? (
                        <Dropdown.Item
                          className={`${downloadStyle.dwnldDropMenuItem}`}
                          onClick={handleShowEndorsement}
                        >
                          Endorsement Copy
                        </Dropdown.Item>
                      ) : null}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_CERTIFICATE_INSURANCE_FILE
                      ) &&
                        certificate && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(certificate).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Certificate of Insurance
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_GST_FILE
                      ) &&
                        gstFile && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(gstFile).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            GST File
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_PAN_CARD_FILE
                      ) &&
                        panCard && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(panCard).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            PAN Card
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_AADHAR_FILE
                      ) &&
                        aadharCard && (
                          <Dropdown.Item
                            onClick={() =>
                              downloadFile(aadharCard).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            Aadhar Card
                          </Dropdown.Item>
                        )}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_QUOTE_FILE
                      ) &&
                        quoteFiles?.length !== 0 &&
                        quoteFiles?.map((item, index) => (
                          <Dropdown.Item
                            key={index}
                            onClick={() =>
                              downloadFile(item).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            {`Quote File ${index + 1}`}
                          </Dropdown.Item>
                        ))}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_ADDITIONAL_DOCUMENT
                      ) &&
                        additionalDocuments?.length !== 0 &&
                        additionalDocuments?.map((item, index) => (
                          <Dropdown.Item
                            key={index}
                            onClick={() =>
                              downloadFile(item).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            {`Additional Document ${index + 1}`}
                          </Dropdown.Item>
                        ))}

                      {hasPermission(
                        currentCompanyPermission,
                        PERMISSION.READ_OLD_POLICIES_FILE
                      ) &&
                        oldPolicies?.length !== 0 &&
                        oldPolicies?.map((item, index) => (
                          <Dropdown.Item
                            key={index}
                            onClick={() =>
                              downloadFile(item).then((res) => {
                                popupOpenWithCheckingPermission(res.imageUrl);
                              })
                            }
                            className={`${downloadStyle.dwnldDropMenuItem}`}
                          >
                            {`Old Policy ${index + 1}`}
                          </Dropdown.Item>
                        ))}
                    </Dropdown.Menu>
                  </Dropdown>
                </Col>
              </Row>
            </div>
          ) : null}

          {statusType === "expired" ? null : (
            <div className={`${style.policyCardInfo}`}>
              <hr className="mt-0 mb-3" />
              {children}
            </div>
          )}
        </div>
      </div>
      <DeclarationModal
        id={id}
        DownloadDeclarationTemplate={DownloadDeclarationTemplate}
        show={showDeclaration}
        declarationType={declarationType}
        declarationUploads={declarationUploads}
        policyStartDate={policyStartDate}
        handleClose={handleCloseDeclaration}
        showDeclarationUpload={showDeclarationUpload}
        {...props}
      />
      <CertificateModal
        title="Endorsement Copy"
        show={showEndorsement}
        selectedCheck={endorsementRadioValue}
        handleClose={handleCloseEndorsement}
      >
        {endorsingCopies.map((data, index) => (
          <CertificateRadio
            id={data.id}
            name="endorsement"
            label={`Endorsement Copy No. ${index + 1} (${new Date(
              data.createdAt
            ).toDateString()})`}
            value={data.id}
            checked={endorsementRadioValue?.id === data.id}
            onChange={() => handleChangeEndorsementRadio(data)}
            key={data.id}
          />
        ))}
      </CertificateModal>
      {/* <CertificateModal
        title="Certificate of Insurance"
        show={showCertificate}
        handleClose={handleCloseCertificate}
      >
        {certificateData.map((data) => (
          <CertificateRadio
            id={data.id}
            name="certificate"
            label={data.label}
            value={data.id}
            checked={certificateRadioValue === data.id}
            onChange={handleChangeCertificateRadio}
            key={data.id}
          />
        ))}
      </CertificateModal> */}
    </>
  );
}
