import React, { useState, useRef } from "react";
import { NEXT_IMAGE_BASE_URL, phoneNumberPattern } from "@/utils";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Form } from "react-bootstrap";

import CommonModal from "..";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ModalBody from "../ModalBody";

import StarFloatIcon from "@/component/v4/Icons/StarFloatIcon";
import { addClientAndSendOtp } from "@/services/clientService";

export default function RequestDemoModal(props) {
  const { show, handleClose } = props;
  const [productValue, setProductValue] = useState();
  const productOptions = [
    { name: "Directors & Officers Insurance", value: "1" },
    { name: "Professional Indemnity Insurance", value: "2" },
    { name: "General Liability Insurance", value: "3" },
    { name: "Fire Insurance", value: "4" },
    { name: "Erection All Risk", value: "5" },
    { name: "Single Transit Policy", value: "6" },
    { name: "Group Health Insurance", value: "7" },
    { name: "Group Personal Accident", value: "8" },
  ];

  const DEFAULT_PRODUCT = {
    id: 26,
    shortName: "HOME",
  };

  const [name, setName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [errors, setErrors] = useState({
    name: false,
    companyName: false,
    phoneNumber: false,
    emailAddress: false,
    productValue: false,
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const formRef = useRef(null);
  const [validated, setValidated] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;

    const isValid = form.checkValidity();

    // phoneNumberPattern
    const newErrors = {
      name: name.trim() === "",
      phoneNumber: phoneNumber.trim() === "",
      emailAddress: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress),
    };

    setErrors(newErrors);
    setValidated(true);

    const hasError = !isValid || Object.values(newErrors).some(Boolean);
    if (hasError) return;
    setLoading(true);

    const urlParams = new URL(window.location.href).searchParams;
    const utm_source = urlParams.get("utm_source") || "";
    const utm_campaign = urlParams.get("utm_campaign") || "";
    const utm_content = urlParams.get("utm_content") || "";
    const utm_medium = urlParams.get("utm_medium") || "";
    const utm_term = urlParams.get("utm_term") || "";
    const gclid = urlParams.get("gclid") || "";
    const loc_physical_ms = urlParams.get("loc_physical_ms") || urlParams.get("geo") || "";
    const device = urlParams.get("device") || "";

    let body = {
      name: name,
      email: emailAddress.toLowerCase(),
      mobile: phoneNumber,
      productId: DEFAULT_PRODUCT.id,
      leadSource: utm_source,
      sourceCampaign: utm_campaign,
      sourceContent: utm_content,
      sourceMedium: utm_medium,
      sourceCampaignTerm: utm_term,
      gclid: gclid,
      loc_physical_ms: loc_physical_ms,
      device
    };

    let data = await addClientAndSendOtp(body);

    if (data.status == 201) {
      setSuccess(true);
    } else {
      let errorRes = await data.json();
      toast.error(errorRes.error);
    }
    setLoading(false);
  };

  const handleFormClick = () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
  };

  const handleModalClose = (e) => {
    setName("");
    setCompanyName("");
    setPhoneNumber("");
    setEmailAddress("");
    setProductValue(null);
    setErrors({
      name: false,
      companyName: false,
      phoneNumber: false,
      emailAddress: false,
      productValue: false,
    });
    setSuccess(false);
    setValidated(false);
    handleClose(e);
  };

  return (
    <CommonModal
      show={show}
      handleClose={handleModalClose}
      icon={<StarFloatIcon />}
      title={success ? "Demo Request Successful!" : "Request a Dashboard Demo"}
    >
      <ModalBody
        form={true}
        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v4/modal/Request_Demo_Img.svg`}
        imageClass="d-none d-lg-block"
        description={
          success
            ? `Thanks for sharing your details ${name ? `, ${name}` : ""}. Our team will contact you soon about your dashboard demo.`
            : "You are almost there! Share a few details & we will show you how our dashboard can work for your business."
        }
        btnTitle={success ? "Close" : "Book Demo"}
        btnVariant={success ? "active" : "secondary"}
        handleFormClick={success ? handleModalClose : handleFormClick}
        error={Object.values(errors).some(Boolean)}
        loading={loading}
        fromClass="pt-0"
      >
        <Form
          ref={formRef}
          noValidate
          validated={validated}
          onSubmit={handleSubmit}
        >
          <FloatInput
            name="name"
            label="Name"
            type="text"
            required={true}
            value={name}
            onChange={(e) => setName(e.target.value)}
            errors={errors.name}
            customClass="mb-4"
          />
          {/* <FloatInput
            name="companyName"
            label="Company Name"
            type="text"
            required={true}
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            errors={errors.companyName}
            customClass="mb-4"
          /> */}
          <FloatInput
            name="phoneNumber"
            label="Phone Number"
            type="number"
            required={true}
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            errors={errors.phoneNumber}
            customClass="mb-4"
          />
          <FloatInput
            name="emailAddress"
            label="Email Address"
            type="email"
            required={true}
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            errors={errors.emailAddress}
            customClass="mb-4"
          />
          {/* <Form.Group
            className={`selectDropDiv searchDropDiv selectDropDivTop
          ${productValue?.value ? "selectedDropDiv" : ""} 
          ${errors.productValue ? "errorDropDiv" : ""}`}
          >
            <SelectSearch
              options={productOptions}
              name="productValue"
              placeholder="Search by keyword"
              onChange={(value, option) => {
                setProductValue(option);
              }}
              search
              value={productValue?.value}
              required
            />
            <label>Select Product</label>
          </Form.Group> */}
        </Form>
      </ModalBody>
    </CommonModal>
  );
}
