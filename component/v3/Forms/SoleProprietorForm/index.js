import React from "react";

import { Row, Col, Form } from "react-bootstrap";

import { toast } from "react-toastify";

import FloatInput from "@/component/v3/FormElements/FloatInput";

import DateInput from "@/component/v4/FormElements/DateInput";
import {
  maritalStatusOptions,
  occupationOptions,
  salutationOptions,
} from "@/constant";
import SelectDropdown from "@/component/v4/FormElements/SelectDropdown";
import { isValidPAN } from "@/utils/validation";

export default function SoleProprietorFrom(props) {
  const {
    soleProprietorDetails,
    setSoleProprietorDetails,
    error,
    invalid,
    setInvalid,
    isReview,
    children,
  } = props;

  const handleChange = (e, field) => {
    const value = e.target.value.toUpperCase();
    setSoleProprietorDetails({ ...soleProprietorDetails, [field]: value });
    if (field === "pan_number") {
      setInvalid((prev) => ({ ...prev, pan_number: !isValidPAN(value) }));
    }
  };

  return (
    <Form>
      <Row className="g-4">
        <Col lg={isReview ? 12 : 6}>
          {/* Salutation */}
          <SelectDropdown
            id={"Salutation"}
            label="Title"
            options={salutationOptions}
            name="Salutation"
            placeholder={`Select Salutation`}
            value={soleProprietorDetails?.salutation}
            onChange={(value, option) => {
              setSoleProprietorDetails({
                ...soleProprietorDetails,
                salutation: value,
                gender: value === "Mr" ? "Male" : "Female",
              });
            }}
            search
            required
            isInvalid={error && !soleProprietorDetails?.salutation}
            className={`${
              error && !soleProprietorDetails?.salutation ? "is-invalid" : ""
            } select-search`}
            renderValue={(valueProps) => (
              <input
                id={`sole-proprietor-salutation-input`}
                className={`select-search-input ${valueProps.className || ""}`}
                {...valueProps}
              />
            )}
          />
        </Col>
        <Col lg={isReview ? 12 : 6}>
          {/* marital_status */}
          <SelectDropdown
            id={"marital_status"}
            label="Marital Status"
            options={maritalStatusOptions}
            name="Marital Status"
            placeholder={`Select Marital Status`}
            value={soleProprietorDetails?.marital_status}
            onChange={(value, option) => {
              setSoleProprietorDetails({
                ...soleProprietorDetails,
                marital_status: value,
              });
            }}
            search
            required
            isInvalid={error && !soleProprietorDetails?.marital_status}
            className={`${
              error && !soleProprietorDetails?.marital_status
                ? "is-invalid"
                : ""
            } select-search`}
            renderValue={(valueProps) => (
              <input
                id={`sole-proprietor-marital-status-input`}
                className={`select-search-input ${valueProps.className || ""}`}
                {...valueProps}
              />
            )}
          />
        </Col>
        <Col lg={isReview ? 12 : 6}>
          {/* occupation */}
          <SelectDropdown
            id={"occupation"}
            label="Occupation"
            options={occupationOptions}
            name="Occupation"
            placeholder={`Select Occupation`}
            value={soleProprietorDetails?.occupation}
            onChange={(value, option) => {
              setSoleProprietorDetails({
                ...soleProprietorDetails,
                occupation: value,
              });
            }}
            search
            required
            isInvalid={error && !soleProprietorDetails?.occupation}
            className={`${
              error && !soleProprietorDetails?.occupation ? "is-invalid" : ""
            } select-search`}
            renderValue={(valueProps) => (
              <input
                id={`sole-proprietor-occupation-input`}
                className={`select-search-input ${valueProps.className || ""}`}
                {...valueProps}
              />
            )}
          />
        </Col>
        <Col lg={isReview ? 12 : 6}>
          <DateInput
            id="date-of-birth"
            name="dob"
            label="Date of Birth"
            required={true}
            value={soleProprietorDetails?.dob || ""}
            onChange={(value) =>
              setSoleProprietorDetails({ ...soleProprietorDetails, dob: value })
            }
            maxDate={(() => {
              const d = new Date();
              d.setFullYear(d.getFullYear() - 18);
              return d.toISOString().slice(0, 10);
            })()}
            errors={error.dob || ""}
            customClass="m-0"
          />
        </Col>
       
        {children}
       
        <Col lg={12}>
          <FloatInput
            name="PAN_No"
            label="PAN Number"
            type="text"
            value={soleProprietorDetails?.pan_number}
            onChange={(e) => handleChange(e, "pan_number")}
            isInvalid={
              invalid?.pan_number ||
              (error && !soleProprietorDetails?.pan_number)
            }
            errors={
              error && !soleProprietorDetails.pan_number
                ? "Please enter PAN Number"
                : invalid.pan_number
                ? "Please write correct PAN Number"
                : ""
            }
            required={true}
            customClass="m-0"
          />
        </Col>
      </Row>
    </Form>
  );
}
