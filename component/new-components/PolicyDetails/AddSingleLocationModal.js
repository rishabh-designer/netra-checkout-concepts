import React, { useMemo, useState } from "react";
import Link from "next/link";

import ContentModal from "../ContentModal";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";
import { addPolicyLocationManager } from "@/services/dashboardService";
import {
  MIXPANEL_EVENTS,
  trackDashboardCta,
} from "@/utils/analytics/mixpanel";

import ArrowRightIcon from "@/component/v4/Icons/ArrowRightIcon";
import PlusSmallIcon from "@/component/v4/Icons/PlusSmallIcon";

import modalStyles from "../ContentModal/style.module.css";
import sharedStyles from "./LocationManagerModal.module.css";

const createEmptyItem = () => ({
  itemName: "",
  itemValue: "",
});

const getOnlyDigits = (value) => String(value || "").replace(/\D/g, "");

const handleNumericKeyDown = (event) => {
  const allowedKeys = [
    "Backspace",
    "Delete",
    "Tab",
    "Enter",
    "Escape",
    "ArrowLeft",
    "ArrowRight",
    "ArrowUp",
    "ArrowDown",
    "Home",
    "End",
  ];

  if (allowedKeys.includes(event.key)) return;
  if (event.ctrlKey || event.metaKey) return;
  if (/^\d$/.test(event.key)) return;
  event.preventDefault();
};

const AddSingleLocationModal = ({
  show,
  onClose,
  backButtonClick,
  policyId,
  userId,
  productName = "",
  insurerName = "",
  onCreated,
}) => {
  const initialFormState = {
    fullAddress: "",
    pincode: "",
    city: "",
    items: [createEmptyItem()],
  };
  const [singleStep, setSingleStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [form, setForm] = useState(initialFormState);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setErrorMessage("");
    setFieldErrors((prev) => {
      if (!prev?.[name]) return prev;
      const next = { ...prev };
      delete next[name];
      return next;
    });

    if (name === "pincode") {
      const numericValue = value.replace(/\D/g, "").slice(0, 6);
      setForm((prev) => ({ ...prev, [name]: numericValue }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index, field, value) => {
    const nextValue = field === "itemValue" ? getOnlyDigits(value) : value;
    setErrorMessage("");
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`items.${index}.${field}`];
      return next;
    });
    setForm((prev) => ({
      ...prev,
      items: prev.items.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: nextValue } : item,
      ),
    }));
  };

  const addItemRow = () => {
    setForm((prev) => ({
      ...prev,
      items: [...prev.items, createEmptyItem()],
    }));
  };

  const removeItemRow = (index) => {
    setForm((prev) => ({
      ...prev,
      items:
        prev.items.length > 1
          ? prev.items.filter((_, itemIndex) => itemIndex !== index)
          : [createEmptyItem()],
    }));
  };

  const toNumber = (value) => {
    if (!value) return 0;
    const parsed = Number(String(value).replace(/,/g, ""));
    return Number.isNaN(parsed) ? 0 : parsed;
  };

  const getStep1Errors = (values) => {
    const next = {};

    const fullAddress = String(values.fullAddress || "").trim();
    const city = String(values.city || "").trim();
    const pincode = String(values.pincode || "").trim();

    if (!fullAddress) next.fullAddress = "Full address is required.";
    else if (fullAddress.length < 3)
      next.fullAddress = "Please enter a complete address.";

    if (!pincode) next.pincode = "Pincode is required.";
    else if (!/^\d{6}$/.test(pincode))
      next.pincode = "Pincode must be exactly 6 digits.";

    if (!city) next.city = "City is required.";
    else if (city.length < 2) next.city = "City must be at least 2 characters.";

    return next;
  };

  const getStep2Errors = (values) => {
    const next = {};
    const items = Array.isArray(values?.items) ? values.items : [];

    if (!items.length) {
      next.items = "At least one item is required.";
      return next;
    }

    items.forEach((item, index) => {
      const itemName = String(item?.itemName || "").trim();
      const itemValueNum = toNumber(item?.itemValue);

      if (!itemName) {
        next[`items.${index}.itemName`] = "Item name is required.";
      }

      if (item?.itemValue === "" || item?.itemValue == null) {
        next[`items.${index}.itemValue`] = "Item value is required.";
      } else if (!(itemValueNum > 0)) {
        next[`items.${index}.itemValue`] = "Item value must be greater than 0.";
      }
    });

    return next;
  };

  const step1Errors = useMemo(() => getStep1Errors(form), [form]);
  const step2Errors = useMemo(() => getStep2Errors(form), [form]);

  const isStep1Valid = Object.keys(step1Errors).length === 0;
  const isStep2Valid = Object.keys(step2Errors).length === 0;

  const resetState = () => {
    setErrorMessage("");
    setIsSubmitting(false);
    setSingleStep(1);
    setForm(initialFormState);
    setFieldErrors({});
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleBackClick = () => {
    if (singleStep === 1) {
      backButtonClick?.();
    } else {
      setSingleStep((prev) => prev - 1);
    }
  };

  const handleStep1Continue = () => {
    const nextErrors = getStep1Errors(form);
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSingleStep(2);
  };

  const handleSubmit = async () => {
    const nextErrors = { ...getStep1Errors(form), ...getStep2Errors(form) };
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    if (!policyId) {
      setErrorMessage("Policy ID is missing.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    const itemDetails = form.items.map((item) => ({
      item_name: item.itemName,
      item_value: toNumber(item.itemValue),
    }));
    trackDashboardCta(MIXPANEL_EVENTS.LOCATION_MANAGER_DETAILS_SUBMITTED, {
      user_id: userId,
      policy_id: policyId,
      address: form.fullAddress,
      pin_code: form.pincode,
      city: form.city,
      "Item Details": itemDetails,
      "Product Name": productName,
      "Insurer Name": insurerName,
    });
    try {
      const res = await addPolicyLocationManager({
        policyId,
        locations: [
          {
            full_address: form.fullAddress,
            pincode: form.pincode,
            city: form.city,
            items: itemDetails,
          },
        ],
      });
      trackDashboardCta(MIXPANEL_EVENTS.LOCATION_MANAGER_SUBMISSION_SUCCESS, {
        user_id: userId,
        policy_id: policyId,
        location_manager_id:
          res?.id || res?.data?.id || res?.locations?.[0]?.id || "",
        "Product Name": productName,
        "Insurer Name": insurerName,
      });
      onCreated?.();
      setSingleStep(3);
    } catch (error) {
      setErrorMessage("Unable to add location. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ContentModal
      show={show}
      handleClose={handleClose}
      backButtonClick={singleStep !== 3 && handleBackClick}
      size="lg"
      title={singleStep === 3 ? "Location Added Successfully!" : "Add Single Location"}
      description={singleStep !== 3 && "Enter the details for this location"}
      isPreviewModal={singleStep === 3 ? true : false}
    >
      {singleStep === 1 ? (
        <div className={modalStyles.formMdlCntnt}>
          <div className={modalStyles.formGrid}>
            <FloatInput
              legacyFloat
              label="Full Address"
              name="fullAddress"
              value={form.fullAddress}
              onChange={handleChange}
              required={true}
              as="textarea"
              tooltip="Enter full address (building, street, area)"
              errors={fieldErrors.fullAddress}
              customClass={modalStyles.formField}
            />
            <FloatInput
              legacyFloat
              label="Pincode"
              name="pincode"
              type="text"
              value={form.pincode}
              onChange={handleChange}
              required={true}
              tooltip="Enter 6-digit pincode"
              errors={fieldErrors.pincode}
              maxLength={6}
              onKeyDown={(e) => {
                const allowedKeys = [
                  "Backspace",
                  "Delete",
                  "Tab",
                  "Enter",
                  "Escape",
                  "ArrowLeft",
                  "ArrowRight",
                  "ArrowUp",
                  "ArrowDown",
                  "Home",
                  "End",
                ];

                if (allowedKeys.includes(e.key)) return;
                if (e.ctrlKey || e.metaKey) return;
                if (/^\d$/.test(e.key)) return;
                e.preventDefault();
              }}
              customClass={modalStyles.formField}
            />
            <FloatInput
              legacyFloat
              label="City"
              name="city"
              value={form.city}
              onChange={handleChange}
              required={true}
              tooltip="Enter city"
              errors={fieldErrors.city}
              customClass={modalStyles.formField}
            />
          </div>
          {errorMessage ? <p className="text-danger font14-m">{errorMessage}</p> : null}
          <div className={`justify-content-end ${modalStyles.modalFooter}`}>
            <ButtonItem
              title="Save & Continue"
              variante="secondary"
              rightIcon={<ArrowRightIcon />}
              size="medium"
              onClick={handleStep1Continue}
              disabled={isSubmitting || !isStep1Valid}
            />
          </div>
        </div>
      ) : null}

      {singleStep === 2 ? (
        <div className={modalStyles.formMdlCntnt}>
          <div className="mb-3 d-flex justify-content-between align-items-center">
            <h5 className="font16-b mb-0">Add Insured Items</h5>
            <ButtonItem
              title="Add More Item"
              variante="orange"
              size="small"
              leftIcon={<PlusSmallIcon />}
              onClick={addItemRow}
              className={sharedStyles.addMoreItemButton}
            />
          </div>

          {form.items.map((item, index) => (
            <div key={`item-row-${index}`} className="mb-3">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="font16-b mb-0">{`Item ${index + 1}`}</h6>
                <button
                  type="button"
                  aria-label="Remove item"
                  title="Remove Item"
                  onClick={() => removeItemRow(index)}
                  disabled={form.items.length === 1}
                  className={sharedStyles.itemActionIconButton}
                >
                  <DeleteItemIcon />
                </button>
              </div>
              <div className="row">
                <div className="col-md-6">
                  <FloatInput
                    legacyFloat
                    label="Item Type"
                    name={`itemName-${index}`}
                    value={item.itemName}
                    onChange={(event) =>
                      handleItemChange(index, "itemName", event.target.value)
                    }
                    required={true}
                    tooltip="Choose Building, Content, or Stock"
                    errors={fieldErrors[`items.${index}.itemName`]}
                    customClass={modalStyles.formField}
                  />
                </div>
                <div className="col-md-6">
                  <FloatInput
                    legacyFloat
                    label="Enter value (₹)"
                    name={`itemValue-${index}`}
                    type="number"
                    value={item.itemValue}
                    onChange={(event) =>
                      handleItemChange(index, "itemValue", event.target.value)
                    }
                    required={true}
                    prefix="₹"
                    tooltip="Enter value (₹)"
                    showNumberInWords={true}
                    errors={fieldErrors[`items.${index}.itemValue`]}
                    customClass={modalStyles.formField}
                    onKeyDown={handleNumericKeyDown}
                  />
                </div>
              </div>
            </div>
          ))}

          {fieldErrors.items ? <p className="text-danger font14-m">{fieldErrors.items}</p> : null}
          {errorMessage ? <p className="text-danger font14-m">{errorMessage}</p> : null}

          <div className={`justify-content-end ${modalStyles.modalFooter}`}>
            <ButtonItem
              title={isSubmitting ? "Adding..." : "Save & Continue"}
              variante="orange"
              rightIcon={<ArrowRightIcon />}
              size="medium"
              onClick={handleSubmit}
              disabled={isSubmitting || !isStep2Valid}
            />
          </div>
        </div>
      ) : null}

      {singleStep === 3 ? (
        <>
          <div className={modalStyles.previewListOuter}>
            <p className="font16-m">
              Your location has been added and is now part of your coverage
            </p>
            <div className={modalStyles.previewList}>
              <div className={modalStyles.previewRow}>
                <span className={`font14-m ${modalStyles.previewLabel}`}>Full Address</span>
                <span className={`font18-m text-secondary ${modalStyles.previewValue}`}>
                  {form.fullAddress || "-"}
                </span>
              </div>
              <div className={modalStyles.previewRow}>
                <span className={`font14-m ${modalStyles.previewLabel}`}>Pincode</span>
                <span className={`font18-m text-secondary ${modalStyles.previewValue}`}>
                  {form.pincode || "-"}
                </span>
              </div>
              <div className={modalStyles.previewRow}>
                <span className={`font14-m ${modalStyles.previewLabel}`}>City</span>
                <span className={`font18-m text-secondary ${modalStyles.previewValue}`}>
                  {form.city || "-"}
                </span>
              </div>
              {form.items.map((item, index) => (
                <div key={`preview-item-${index}`} className={modalStyles.previewRow}>
                  <span className={`font14-m ${modalStyles.previewLabel}`}>
                    Insured Items {index + 1}
                  </span>
                  <span className={`font18-m text-secondary ${modalStyles.previewValue}`}>
                    {item.itemName || "-"} | {item.itemValue || "-"}
                  </span>
                </div>
              ))}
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
            <ButtonItem
              title="Add Another Location"
              variante="ghost"
              size="medium"
              onClick={resetState}
              className="w-auto"
            />
          </div>
        </>
      ) : null}
    </ContentModal>
  );
};

const DeleteItemIcon = () => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 16 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <path
      d="M6.33333 2.66667H9.66667M2.66667 4H13.3333M12.6667 4L12 12.6667C11.9482 13.3406 11.3862 13.8614 10.7104 13.8614H5.2896C4.61382 13.8614 4.05178 13.3406 4 12.6667L3.33333 4M6.66667 6.66667V10.6667M9.33333 6.66667V10.6667"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default AddSingleLocationModal;
