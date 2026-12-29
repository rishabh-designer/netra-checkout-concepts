import React, { useContext, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import * as XLSX from "xlsx";
import dayjs from "dayjs";

import { Form } from "react-bootstrap";

import ContentModal from "../ContentModal";
import ButtonItem from "@/component/v3/Button";
import ButtonItemV4 from "@/component/v4/Button";

import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import modalStyles from "../ContentModal/style.module.css";
import styles from "./LocationManagerModal.module.css";
import {
  updateUserPolicy,
  updateUserPolicyFile,
} from "@/services/clientService";
import StateContext from "@/StateContext";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

const INVOICE_NO_HEADER = "Invoice No.";

const MarineDeclarationModal = ({
  show,
  onClose,
  onSubmitSuccess,
  onDownload,
  isDownloadDisabled,
  policyId,
  companyDetails,
  insurerDetails,
  productData,
  declarationPeriod,
  declarationValue,
}) => {
  const { currentClientDetails, currentClient } = useContext(StateContext);
  const [clicked, setClicked] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [uploadedFileUrl, setUploadedFileUrl] = useState("");
  const [isChecked, setIsChecked] = useState(false);
  const [step, setStep] = useState(1);
  const [tableHeaders, setTableHeaders] = useState([]);
  const [tableRows, setTableRows] = useState([]);
  const [isInvalidType, setIsInvalidType] = useState(false);

  const getModalSize = (columnCount) => {
    if (columnCount >= 10) return modalStyles.mdl_xxl;
    if (columnCount >= 7) return "lg";
    return "md";
  };

  const handleDownload = () => {
    if (onDownload) onDownload();
    setClicked(true);
  };

  const parseSheet = (workbook) => {
    const sheetName = workbook.SheetNames[0];
    const sheet = workbook.Sheets[sheetName];
    const rows = XLSX.utils.sheet_to_json(sheet, {
      header: 1,
      defval: "",
      blankrows: false,
    });
    if (!rows.length) return { headers: [], data: [] };
    if (rows.length < 5) return { headers: [], data: [] };
    const normalize = (value) =>
      String(value || "")
        .trim()
        .toLowerCase();
    const headers = rows[4] || [];
    const invoiceIndex = headers.findIndex(
      (cell) => normalize(cell) === normalize(INVOICE_NO_HEADER),
    );
    if (invoiceIndex === -1) return { headers: [], data: [] };
    const data = rows.slice(5);
    const sanitizedData = data.filter((row) => {
      const hasInvoice = String(row[invoiceIndex] || "").trim() !== "";
      const hasAnyValue = row.some((cell) => String(cell || "").trim() !== "");
      return hasInvoice && hasAnyValue;
    });
    return { headers, data: sanitizedData };
  };

  const handleFileUpload = async (files) => {
    const file = files?.[0];
    if (!file) return;
    if (!file.name.match(`^.*\\.(xls|xlsx|csv|xlsm|xlsb|numbers)$`)) {
      setIsInvalidType(true);
      return;
    }

    setIsInvalidType(false);
    setUploadedFile(file);
    trackDashboardCta(MIXPANEL_EVENTS.MARINE_DECLARATION_UPLOADED, {
      user_id: currentClientDetails?.id || currentClient?.id,
      policy_id: policyId,
      "Product Name": productData?.name || productData?.productName || "",
      "Insurer Name":
        insurerDetails?.name || insurerDetails?.insurerName || "",
    });

    let headers = [];
    let data = [];
    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const parsed = parseSheet(workbook);
      headers = parsed.headers;
      data = parsed.data;
    } catch (err) {
      console.error("Failed to parse uploaded declaration file", err);
    }
    setTableHeaders(headers);
    setTableRows(data);
    setStep(2);

    const formData = new FormData();
    formData.append("file", file);
    if (companyDetails?.id) formData.append("companyId", companyDetails.id);
    if (productData?.id) formData.append("productId", productData.id);
    formData.append("fieldName", "declaration");
    const res = await updateUserPolicyFile(formData);
    const fileUrl = res?.imageUrl || res?.data?.imageUrl || "";
    setUploadedFileUrl(fileUrl);
  };

  const handleCancel = () => {
    setUploadedFile(null);
    setTableHeaders([]);
    setTableRows([]);
    setStep(1);
  };

  const handleFileUploadChange = async ({ imageUrl }) => {
    if (!policyId || !imageUrl) return false;
    const baseDeclaration =
      declarationPeriod && typeof declarationPeriod === "object"
        ? declarationPeriod
        : { declarationPeriod };
    const body = {
      declarationUploads: [
        {
          ...baseDeclaration,
          declarationPeriod:
            baseDeclaration?.declarationPeriod || declarationPeriod,
          declarationValue: null,
          file: imageUrl,
        },
      ],
    };
    try {
      trackDashboardCta(MIXPANEL_EVENTS.MARINE_DECLARATION_SUBMISSION, {
        user_id: currentClientDetails?.id || currentClient?.id,
        policy_id: policyId,
        "Product Name": productData?.name || productData?.productName || "",
        "Insurer Name":
          insurerDetails?.name || insurerDetails?.insurerName || "",
      });
      await updateUserPolicy({ id: policyId, body });
      trackDashboardCta(
        MIXPANEL_EVENTS.MARINE_DECLARATION_SUBMISSION_SUCCESS,
        {
          user_id: currentClientDetails?.id || currentClient?.id,
          policy_id: policyId,
          "Product Name": productData?.name || productData?.productName || "",
          "Insurer Name":
            insurerDetails?.name || insurerDetails?.insurerName || "",
        },
      );
      onSubmitSuccess?.();
      return true;
    } catch (error) {
      console.error("Failed to submit marine declaration", error);
      return false;
    }
  };

  const resetModalState = () => {
    setClicked(false);
    setUploadedFile(null);
    setUploadedFileUrl("");
    setIsChecked(false);
    setStep(1);
    setTableHeaders([]);
    setTableRows([]);
    setIsInvalidType(false);
  };

  useEffect(() => {
    // Ensure every open starts at the upload flow, even if parent closed us externally.
    if (!show) {
      setClicked(false);
      setUploadedFile(null);
      setUploadedFileUrl("");
      setIsChecked(false);
      setStep(1);
      setTableHeaders([]);
      setTableRows([]);
      setIsInvalidType(false);
    }
  }, [show, policyId, declarationPeriod?.id]);

  const handleSubmitDeclaration = async () => {
    if (!uploadedFileUrl || !policyId) return;
    if (step == 3) {
      const submitted = await handleFileUploadChange({
        imageUrl: uploadedFileUrl,
      });
      if (!submitted) return;
    }
    setStep(step === 3 ? 4 : 3);
  };

  const handleClose = () => {
    resetModalState();
    onClose?.();
  };

  const hasTableData = useMemo(
    () => tableHeaders.length > 0 && tableRows.length > 0,
    [tableHeaders, tableRows],
  );

  const toText = (value) => {
    if (value === undefined || value === null) return "";
    return String(value).trim();
  };

  const loggedInUserName = useMemo(
    () => toText(currentClientDetails?.name || currentClient?.name) || "User",
    [currentClient, currentClientDetails],
  );

  const toImageUrl = (value) => {
    const src = toText(value);
    if (!src) return "";
    if (/^https?:\/\//i.test(src)) return src;
    if (src.startsWith("//")) return `https:${src}`;
    if (src.startsWith("/")) return `https://${NEXT_IMAGE_BASE_URL}${src}`;
    return `https://${src}`;
  };

  const successSummary = useMemo(() => {
    const safePolicyId = toText(policyId).replace(/[^a-zA-Z0-9]/g, "");
    const rowId = toText(declarationPeriod?.id).replace(/[^a-zA-Z0-9]/g, "");
    const requestSuffixSource =
      rowId || safePolicyId || dayjs().format("DDMMYY");
    const requestSuffix = requestSuffixSource.slice(-5).padStart(5, "0");
    const requestId =
      toText(declarationPeriod?.requestId) ||
      toText(declarationPeriod?.endorsementId) ||
      `${safePolicyId || "BKREQ"}-R${requestSuffix}`;

    const filedDate = dayjs().format("DD/MM/YYYY");

    const insurerName =
      toText(insurerDetails?.name || insurerDetails?.insurerName) ||
      toText(productData?.insurerName) ||
      toText(companyDetails?.companyName) ||
      "Insurance Partner";
    const insurerLogo = toImageUrl(
      insurerDetails?.image ||
        insurerDetails?.logoUrl ||
        insurerDetails?.logo ||
        companyDetails?.image ||
        companyDetails?.logoUrl,
    );

    const declarationPeriodLabel = toText(declarationPeriod?.declarationPeriod);
    const endorsementType = declarationPeriodLabel
      ? `${declarationPeriodLabel} Declaration`
      : "Marine Declaration";

    return {
      title:
        toText(productData?.name) ||
        toText(productData?.productName) ||
        "Marine Open Policy",
      statusLabel:
        toText(declarationPeriod?.statusLabel) ||
        toText(declarationPeriod?.status) ||
        "Pending",
      icon:
        toText(productData?.image) ||
        `https://${NEXT_IMAGE_BASE_URL}/v4/icons/shieldPrimaryIcon.svg`,
      insurerName,
      insurerLogo,
      endorsementType,
      filedDate,
      requestId,
      declarationValue:
        declarationValue || declarationValue === 0 ? declarationValue : null,
    };
  }, [
    companyDetails,
    declarationPeriod,
    declarationValue,
    insurerDetails,
    policyId,
    productData,
  ]);

  const displayColumns = useMemo(
    () =>
      tableHeaders
        .map((header, index) => ({
          header,
          index,
        }))
        .filter(
          ({ header }) =>
            !(header === undefined || header === null) &&
            String(header).trim() !== "",
        ),
    [tableHeaders],
  );

  const modalSize =
    step === 3 ? getModalSize(displayColumns.length) : undefined;

  const isDateHeader = (header) =>
    typeof header === "string" && /date/i.test(header);

  const formatCellValue = (value, header) => {
    if (value instanceof Date) {
      return dayjs(value).format("DD/MM/YYYY");
    }

    if (typeof value === "number" && isDateHeader(header)) {
      // Excel stores dates as serial numbers; convert serials to JS Date.
      const excelEpoch = Date.UTC(1899, 11, 30); // Excel epoch
      const msPerDay = 24 * 60 * 60 * 1000;
      const date = new Date(excelEpoch + value * msPerDay);
      return Number.isNaN(date.getTime())
        ? value
        : dayjs(date).format("DD/MM/YYYY");
    }

    if (
      typeof value === "string" &&
      isDateHeader(header) &&
      dayjs(value).isValid()
    ) {
      return dayjs(value).format("DD/MM/YYYY");
    }

    return value ?? "";
  };

  const handleStartAnotherDeclaration = () => {
    setClicked(false);
    setUploadedFile(null);
    setUploadedFileUrl("");
    setIsChecked(false);
    setStep(1);
    setTableHeaders([]);
    setTableRows([]);
    setIsInvalidType(false);
  };

  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      size={modalSize}
      title={
        step === 4 ? "Declaration Submitted" : "Marine Declaration Template"
      }
      modalClassName={modalSize}
      backButtonClick={
        step === 4 ? null : step > 2 ? () => setStep(step - 1) : null
      }
    >
      <Form id="signDocumentForm">
        {step < 3 && (
          <>
            <div className={modalStyles.marineDclrtnMdlCntnt}>
              <p className="font16-m mb-3">
                Download the template, fill it in, and upload to continue
              </p>
              {/* TO DO: Make it dynamic */}
              <ButtonItem
                title={clicked ? "Download Again" : "Download Template"}
                variante={clicked ? "ghost" : "orange"}
                size="medium"
                rightIcon={<DownloadIcon />}
                onClick={handleDownload}
                disabled={isDownloadDisabled}
                className="w-auto"
              />
              {clicked && (
                <div className="mt-4">
                  <p className="font14-m text-gray-light mt-3 mb-0">
                    Upload your completed Marine Declaration file (CSV or XLSX)
                  </p>
                  <hr className="mt-1 mb-2"></hr>
                  {!uploadedFile ? (
                    <ImageUpload
                      fileKey="signedDocument"
                      onUpload={handleFileUpload}
                      onRemove={handleCancel}
                      label="Marine Declaration"
                      validExtensions={[".csv", ".xlsx", ".xls", ".numbers"]}
                    />
                  ) : (
                    <ImageUpload
                      fileKey="signedDocument"
                      onUpload={handleFileUpload}
                      onRemove={handleCancel}
                      label="Successfully Uploaded!"
                      validExtensions={[".csv", ".xlsx", ".xls", ".numbers"]}
                      fileName={uploadedFile?.name}
                    />
                  )}
                </div>
              )}
            </div>
            <div className={modalStyles.modalFooter}>
              <Form.Check
                id="authorisedSignatory"
                label="Signed by an authorised signatory"
                name="authorisedSignatory"
                type="checkbox"
                onChange={(e) => setIsChecked(e.target.checked)}
                className={modalStyles.formCheckbox}
              />
              <ButtonItem
                title="Submit Declaration"
                variante="orange"
                size="medium"
                rightIcon={<ArrowRightIcon />}
                disabled={!isChecked || !uploadedFile || !hasTableData}
                onClick={handleSubmitDeclaration}
              />
            </div>
          </>
        )}
        {step === 3 && (
          <>
            <div className={modalStyles.marineDclrtnMdlCntnt}>
              {hasTableData ? (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        {displayColumns.map(({ header, index }) => (
                          <th key={`${header}-${index}`}>{header}</th>
                        ))}
                      </tr>
                      <tr className={styles.separatorRow}>
                        <td colSpan={Math.max(displayColumns.length, 1)}>
                          <div className={styles.separatorRowBorder}></div>
                        </td>
                      </tr>
                    </thead>
                    <tbody>
                      {tableRows.map((row, rowIndex) => (
                        <tr
                          key={`row-${rowIndex}`}
                          className={styles.contentRow}
                        >
                          {displayColumns.map(({ header, index }) => (
                            <td key={`cell-${rowIndex}-${index}`}>
                              {formatCellValue(row[index], header)}
                              <div className={styles.tableCellBorder}></div>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="font14-m text-gray-light mb-0">
                  No rows found in the uploaded file.
                </p>
              )}
            </div>
            <div className={`justify-content-end ${modalStyles.modalFooter}`}>
              {/* <ButtonItem
                title="Back"
                variante="ghost"
                size="medium"
                onClick={handleBackToUpload}
                className="w-auto"
              /> */}
              <ButtonItem
                title="Submit Declaration"
                variante="orange"
                size="medium"
                rightIcon={<ArrowRight />}
                disabled={!isChecked || !uploadedFile || !hasTableData}
                onClick={handleSubmitDeclaration}
              />
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <div className={modalStyles.previewListOuter}>
              <div className={styles.declarationSuccessGrid}>
                <div className={styles.declarationSuccessInfo}>
                  <p className="font16-m mb-0">
                    Your declaration has been submitted successfully and is
                    being processed.
                  </p>
                  <p className="font16-m mb-0">
                    Track its progress anytime in Marine Declarations.
                  </p>
                </div>
                <div className={styles.declarationSummaryCard}>
                  <div className={styles.declarationSummaryCardBg}>
                    <MarineDeclarationFolderBg />
                  </div>
                  <div className={styles.declarationSummaryTop}>
                    <span
                      className={`${styles.status} ${styles.statusPending} font12-m`}
                    >
                      <i></i>
                      {successSummary.statusLabel}
                    </span>
                  </div>
                  <div className={styles.declarationSummaryHeader}>
                    <h4 className="font20-b mb-0">{successSummary.title}</h4>
                    <span className={styles.declarationSummaryIcon}>
                      <Image
                        src={successSummary.icon}
                        width={48}
                        height={48}
                        alt={successSummary.title}
                      />
                    </span>
                  </div>
                  <div className={styles.declarationSummaryBody}>
                    <div className={styles.declarationSummaryMeta}>
                      <p className="font12-m text-gray-light mb-1">
                        Insurance Partner
                      </p>
                      {successSummary.insurerLogo ? (
                        <span className={styles.declarationSummaryLogo}>
                          <Image
                            src={successSummary.insurerLogo}
                            width={86}
                            height={24}
                            alt={successSummary.insurerName}
                          />
                        </span>
                      ) : (
                        <p className="font14-b text-secondary mb-0">
                          {successSummary.insurerName}
                        </p>
                      )}
                    </div>
                    <div className={styles.declarationSummaryMeta}>
                      <p className="font12-m text-gray-light mb-1">
                        Declaration Period
                      </p>
                      <span
                        className={`${styles.declarationSummaryTypeChip} font12-m`}
                      >
                        {successSummary.endorsementType}
                      </span>
                    </div>
                    <div className={styles.declarationSummaryMeta}>
                      <p className="font12-m text-gray-light mb-1">
                        Filed Date
                      </p>
                      <p className="font16-m text-secondary mb-0">
                        {successSummary.filedDate}
                      </p>
                    </div>
                    <div className={styles.declarationSummaryMeta}>
                      <p className="font12-m text-gray-light mb-1">
                        Request ID
                      </p>
                      <p className="font16-m text-secondary mb-0">
                        {successSummary.requestId}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className={`justify-content-end ${modalStyles.modalFooter}`}>
              <ButtonItem
                title="Close"
                variante="ghost"
                size="medium"
                onClick={handleClose}
                className="w-auto"
              />
              <ButtonItemV4
                label="Submit Another Declaration"
                variant="outline"
                size="medium"
                onClick={handleStartAnotherDeclaration}
                className="w-auto"
              />
            </div>
          </>
        )}
      </Form>
    </ContentModal>
  );
};

export default MarineDeclarationModal;

const MarineDeclarationFolderBg = () => (
  <svg
    width="447"
    height="394"
    viewBox="0 0 447 394"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g filter="url(#filter0_di_503_10961)">
      <path
        d="M410.393 66C410.393 52.7452 399.647 42 386.393 42H282.881C277.852 42 272.854 42.7905 268.07 44.3425L242.2 52.7349C237.416 54.2869 232.418 55.0774 227.388 55.0774H68.0005C54.7457 55.0774 44.0005 65.8225 44.0005 79.0774V323.562C44.0005 336.817 54.7457 347.562 68.0005 347.562H386.393C399.647 347.562 410.393 336.817 410.393 323.562V66Z"
        fill="url(#paint0_linear_503_10961)"
      />
      <path
        d="M386.393 42.5H282.882C277.905 42.5 272.958 43.2825 268.224 44.8184L242.354 53.2109C237.521 54.7791 232.47 55.5771 227.388 55.5771H68.001C55.0224 55.5771 44.5011 66.0986 44.501 79.0771V323.562C44.5011 336.541 55.0223 347.062 68.001 347.062H386.393C399.371 347.062 409.892 336.541 409.893 323.562V66C409.893 53.0213 399.371 42.5 386.393 42.5Z"
        stroke="#D1C6FF"
      />
    </g>
    <defs>
      <filter
        id="filter0_di_503_10961"
        x="0"
        y="0"
        width="454.393"
        height="393.562"
        filterUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feFlood flood-opacity="0" result="BackgroundImageFix" />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feMorphology
          radius="4"
          operator="erode"
          in="SourceAlpha"
          result="effect1_dropShadow_503_10961"
        />
        <feOffset dy="2" />
        <feGaussianBlur stdDeviation="24" />
        <feComposite in2="hardAlpha" operator="out" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.054902 0 0 0 0 0.168627 0 0 0 0 0.447059 0 0 0 0.12 0"
        />
        <feBlend
          mode="normal"
          in2="BackgroundImageFix"
          result="effect1_dropShadow_503_10961"
        />
        <feBlend
          mode="normal"
          in="SourceGraphic"
          in2="effect1_dropShadow_503_10961"
          result="shape"
        />
        <feColorMatrix
          in="SourceAlpha"
          type="matrix"
          values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          result="hardAlpha"
        />
        <feOffset />
        <feGaussianBlur stdDeviation="12" />
        <feComposite in2="hardAlpha" operator="arithmetic" k2="-1" k3="1" />
        <feColorMatrix
          type="matrix"
          values="0 0 0 0 0.254902 0 0 0 0 0 0 0 0 0 0.811765 0 0 0 0.24 0"
        />
        <feBlend
          mode="normal"
          in2="shape"
          result="effect2_innerShadow_503_10961"
        />
      </filter>
      <linearGradient
        id="paint0_linear_503_10961"
        x1="239.197"
        y1="42"
        x2="239.197"
        y2="347.562"
        gradientUnits="userSpaceOnUse"
      >
        <stop stop-color="white" />
        <stop offset="1" stop-color="#F4F1FF" />
      </linearGradient>
    </defs>
  </svg>
);
