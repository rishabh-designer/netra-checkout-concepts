import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import * as XLSX from "xlsx";
import { popupOpenWithCheckingPermission } from "@/utils";

import Form from "react-bootstrap/Form";

import ContentModal from "../ContentModal";
import ButtonItem from "@/component/v3/Button";
import ImageUpload from "@/component/v4/FormElements/ImageUpload";
import { addPolicyLocationManager } from "@/services/dashboardService";
import { getProductDocumentByName } from "@/services/productService";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";

import styles from "./LocationManagerModal.module.css";
import modalStyles from "../ContentModal/style.module.css";

const FALLBACK_TEMPLATE_URL =
  "https://images.bimakavach.com/template/Multiple+Location+Update.xlsx";

const REQUIRED_HEADERS = [
  "Sr. No.",
  "Pincode",
  "City",
  "State",
  "Address",
  "Item Name",
  "Item Value",
];

const AddMultipleLocationsModal = ({
  show,
  onClose,
  backButtonClick,
  policyId,
  productId,
  userId,
  productName = "",
  insurerName = "",
  onCreated,
}) => {
  const [clicked, setClicked] = useState(false);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [step, setStep] = useState(1);
  const [tableHeaders, setTableHeaders] = useState([]);
  const [tableRows, setTableRows] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [templateUrl, setTemplateUrl] = useState(FALLBACK_TEMPLATE_URL);

  useEffect(() => {
    let isActive = true;
    if (!show || !productId) return undefined;

    getProductDocumentByName({
      productId,
      documentName: "location_manager",
    })
      .then((res) => {
        if (!isActive) return;
        const apiTemplateUrl = res?.document_url;
        setTemplateUrl(apiTemplateUrl || FALLBACK_TEMPLATE_URL);
      })
      .catch(() => {
        if (!isActive) return;
        setTemplateUrl(FALLBACK_TEMPLATE_URL);
      });

    return () => {
      isActive = false;
    };
  }, [productId, show]);


  const getModalSize = (columnCount) => {
    if (columnCount >= 10) return modalStyles.mdl_xxl;
    if (columnCount >= 7) return "xl";
    return "lg";
  };

  const handleDownload = () => {
    if (templateUrl) {
      popupOpenWithCheckingPermission(templateUrl);
    }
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
    const [headers, ...data] = rows;
    const sanitizedData = data.filter((row) =>
      row.some((cell) => String(cell || "").trim() !== ""),
    );
    return { headers, data: sanitizedData };
  };

  const normalize = (value) =>
    String(value || "")
      .trim()
      .toLowerCase();

  const toNumber = (value) => {
    if (value === null || value === undefined || value === "") return 0;
    const parsed = Number(String(value).replace(/,/g, ""));
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const groupLocations = (rows) => {
    const groupedMap = new Map();

    rows.forEach((location) => {
      const key = [
        normalize(location.full_address),
        normalize(location.pincode),
        normalize(location.city),
      ].join("::");

      const current = groupedMap.get(key) || {
        full_address: location.full_address,
        pincode: location.pincode,
        city: location.city,
        items: [],
      };

      current.items.push({
        item_name: location.item_name,
        item_value: location.item_value,
      });

      groupedMap.set(key, current);
    });

    return Array.from(groupedMap.values());
  };

  const handleFileUpload = async (files) => {
    const file = files[0];
    if (file) {
      setUploadedFile(file);
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const { headers, data } = parseSheet(workbook);
      setTableHeaders(headers);
      setTableRows(data.filter((row) => (row[1]) !== ""));
      setErrorMessage("");
    }
  };

  const handleCancel = () => {
    setUploadedFile(null);
    setTableHeaders([]);
    setTableRows([]);
    setStep(1);
  };

  const resetModalState = () => {
    setClicked(false);
    setUploadedFile(null);
    setTableHeaders([]);
    setTableRows([]);
    setStep(1);
    setIsSubmitting(false);
    setErrorMessage("");
  };

  const handleSubmitLocations = () => {
    if (!policyId) {
      setErrorMessage("Policy ID is missing.");
      return;
    }
    if (!tableHeaders.length || !tableRows.length) {
      setErrorMessage("No rows found to submit.");
      return;
    }

    const headerIndex = REQUIRED_HEADERS.reduce((acc, header) => {
      const index = tableHeaders.findIndex(
        (cell) => normalize(cell) === normalize(header),
      );
      acc[header] = index;
      return acc;
    }, {});

    const missingHeaders = REQUIRED_HEADERS.filter(
      (header) => headerIndex[header] === -1,
    );
    if (missingHeaders.length) {
      setErrorMessage(`Missing headers: ${missingHeaders.join(", ")}`);
      return;
    }

    const locationRows = tableRows
      .map((row) => {
        const pincode = row[headerIndex["Pincode"]];
        const city = row[headerIndex["City"]];
        const address = row[headerIndex["Address"]];
        const itemName = row[headerIndex["Item Name"]];
        const itemValue = toNumber(row[headerIndex["Item Value"]]);
        if (!pincode && !city && !address) return null;
        if (!String(itemName || "").trim() || !(itemValue > 0)) return null;
        return {
          full_address: address || "",
          pincode: pincode || "",
          city: city || "",
          item_name: itemName || "",
          item_value: itemValue,
        };
      })
      .filter(Boolean);

    if (!locationRows.length) {
      setErrorMessage("No valid location rows found.");
      return;
    }

    const locations = groupLocations(locationRows);

    setIsSubmitting(true);
    setErrorMessage("");
    trackDashboardCta(MIXPANEL_EVENTS.LOCATION_MANAGER_DETAILS_SUBMITTED, {
      user_id: userId,
      policy_id: policyId,
      address: "",
      pin_code: "",
      city: "",
      "Item Details": locations,
      "Product Name": productName,
      "Insurer Name": insurerName,
    });
    addPolicyLocationManager({ policyId, locations })
      .then((res) => {
        trackDashboardCta(MIXPANEL_EVENTS.LOCATION_MANAGER_SUBMISSION_SUCCESS, {
          user_id: userId,
          policy_id: policyId,
          location_manager_id:
            res?.id || res?.data?.id || res?.locations?.[0]?.id || "",
          "Product Name": productName,
          "Insurer Name": insurerName,
        });
        onCreated?.();
        setStep(3);
      })
      .catch(() => {
        setErrorMessage("Unable to add locations. Please try again.");
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleClose = () => {
    resetModalState();
    onClose();
  }

  const handleBackToUpload = (onClose) => {
    resetModalState();
    setStep(1);
    if (onClose) onClose();
  };

  const hasTableData = useMemo(
    () => tableHeaders.length > 0 && tableRows.length > 0,
    [tableHeaders, tableRows],
  );

  const handleBackClick = () => {
    if (step === 1) {
      backButtonClick?.();
    } else {
      setStep((prev) => prev - 1);
    }
  };

  const modalSize = step === 2 ? getModalSize(tableHeaders.length) : undefined;

  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      backButtonClick={(step === 1 || step === 2) && handleBackClick}
      title={
        step === 3
          ? "Location Added Successfully!"
          : step === 2
            ? "Review Your Locations"
            : "Add Multiple Locations"
      }
      description={
        step === 1 
        ? "Download, fill, and upload the template to add multiple locations"
        : step === 2
          ? "Please check the details before submitting"
          : ""
      }
      isPreviewModal={step === 3 ? true : false}
      modalClassName={modalSize}
    >
      {step === 1 && (
        <>
          <div className={styles.multiLctnMdlCntnt}>
            <ButtonItem
              title={
                clicked
                  ? "Download Again"
                  : "Download Template"
              }
              variante={clicked ? "active" : "primary"}
              size="medium"
              rightIcon={<DownloadIcon />}
              onClick={handleDownload}
              disabled={!templateUrl}
              className="w-auto"
            />
            {clicked && (
              <div className="mt-4">
                <p className="font14-m text-gray-light mt-3 mb-0">
                  Please upload a CSV or XLSX file for multiple locations
                </p>
                <hr className="mt-1 mb-2"></hr>
                {!uploadedFile ? (
                  <ImageUpload
                    fileKey="multipleLocations"
                    onUpload={handleFileUpload}
                    onRemove={handleCancel}
                    label="Multiple Locations"
                    validExtensions={[".csv", ".xlsx", ".xls", ".numbers"]}
                  />
                ) : (
                  <ImageUpload
                    fileKey="multipleLocations"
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
            <div></div>
            {/* <Form.Check
              id="signed-by-company-authorised-person"
              label="Signed By Company’s Authorised Person"
              name="signedByCompanyAuthorisedPerson"
              type="checkbox"
              onClick={() => {}}
              className={modalStyles.formCheckbox}
            /> */}
            <ButtonItem
              title="Upload & Continue"
              variante="secondary"
              size="medium"
              rightIcon={<ArrowRightIcon />}
              disabled={!uploadedFile}
              onClick={() => setStep(2)}
            />
          </div>
        </>
      )}

      {step === 2 && (
        <>
          <div className={styles.multiLctnMdlCntnt}>
            {/* <h5 className="font16-b text-secondary mb-2">
            Review Location Details
          </h5> */}
            {hasTableData ? (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      {tableHeaders.map((header, index) => (
                        <th key={`${header}-${index}`}>{header}</th>
                      ))}
                    </tr>
                    <tr className={styles.separatorRow}>
                      <td colSpan={Math.max(tableHeaders.length, 1)}>
                        <div className={styles.separatorRowBorder}></div>
                      </td>
                    </tr>
                  </thead>
                  <tbody>
                    {tableRows.map((row, rowIndex) => (
                      <tr key={`row-${rowIndex}`} className={styles.contentRow}>
                        {tableHeaders.map((_, colIndex) => (
                          <td key={`cell-${rowIndex}-${colIndex}`}>
                            {row[colIndex] ?? ""}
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
          {errorMessage ? (
            <p className="text-danger font14-m">{errorMessage}</p>
          ) : null}
          <div className={`justify-content-end ${modalStyles.modalFooter}`}>
            {/* <ButtonItem
              title="Back"
              variante="ghost"
              size="medium"
              onClick={handleBackToUpload}
              className="w-auto"
            /> */}
            <ButtonItem
              title="Confirm & Add Locations"
              variante="orange"
              size="medium"
              rightIcon={<ArrowRight />}
              disabled={!hasTableData || isSubmitting}
              onClick={handleSubmitLocations}
            />
          </div>
        </>
      )}

      {step === 3 && (
        <div className={modalStyles.previewListOuter}>
          <p className="font16-m">
             Your location has been added and is now part of your coverage
          </p>
          <div className={modalStyles.previewIconPlaceholder}>
            <div className={modalStyles.previewRotateIcon}>
              <i>
                <Image
                  src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/checkRotateIcon.svg`}
                  width={64}
                  height={52}
                  alt="Preview Icon"
                />
              </i>
            </div>
          </div>
          <div className={`justify-content-end ${modalStyles.modalFooter}`}>
            <ButtonItem
              title="Close"
              variante="ghost"
              size="medium"
              onClick={() => handleBackToUpload(onClose)}
              className="w-auto"
            />
            <ButtonItem
              title="Add Another Location"
              variante="ghost"
              size="medium"
              onClick={handleBackToUpload}
              className="w-auto"
            />
          </div>
        </div>
      )}
    </ContentModal>
  );
};

export default AddMultipleLocationsModal;
