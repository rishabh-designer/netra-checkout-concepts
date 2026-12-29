import React, { useState, useRef } from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import SelectSearchModule from "react-select-search";
const SelectSearch = SelectSearchModule?.default || SelectSearchModule;
import "react-select-search/style.css";

import { Form } from "react-bootstrap";

import CommonModal from "..";
import FloatInput from "@/component/v3/FormElements/FloatInput";

import StarFloatIcon from "@/component/v4/Icons/StarFloatIcon";
import ModalBody from "../ModalBody";

export default function RequestCallBackModal(props) {
  const { show, handleClose } = props;
  const [productValue, setProductValue] = useState();
  const productOptions = [
    { name: 'Directors & Officers Insurance', value: '1' },
    { name: 'Professional Indemnity Insurance', value: '2' },
    { name: 'General Liability Insurance', value: '3' },
    { name: 'Fire Insurance', value: '4' },
    { name: 'Erection All Risk', value: '5' },
    { name: 'Single Transit Policy', value: '6' },
    { name: 'Group Health Insurance', value: '7' },
    { name: 'Group Personal Accident', value: '8' },
  ];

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
  const [success, setSuccess] = useState(false);

  const formRef = useRef(null);
  const [validated, setValidated] = useState(false);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = event.currentTarget;

    const isValid = form.checkValidity();

    const newErrors = {
      name: name.trim() === "",
      companyName: companyName.trim() === "",
      phoneNumber: phoneNumber.trim() === "",
      emailAddress: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress),
      productValue: !productValue,
    };

    setErrors(newErrors);
    setValidated(true);

    const hasError = !isValid || Object.values(newErrors).some(Boolean);
    if (hasError) return;

    setSuccess(true);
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
      title={success ? "Callback Confirmed" : "Request a Callback"}
    >
      <ModalBody
        form={true}
        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v4/modal/Request_Callback_Img.svg`}
        description={
          success
            ? `Thank you for filling in your details, ${name || "User"}. Our Team of Dedicated Bima Experts will reach out to you for your interest in ${productValue?.name || "your selected product"}`
            : "You are one step closer to effortless insurance. Please help us understand your needs by filling these details and Requesting a Call from our IRDAI Certified Bima Experts."
        }
        btnTitle={success ? "Close Tab" : "Request a Call"}
        btnVariant={success ? "active" : "secondary"}
        handleFormClick={success ? handleModalClose : handleFormClick}
        error={Object.values(errors).some(Boolean)}
      >
        <Form ref={formRef} noValidate validated={validated} onSubmit={handleSubmit}>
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
          <FloatInput
            name="companyName"
            label="Company Name"
            type="text"
            required={true}
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            errors={errors.companyName}
            customClass="mb-4"
          />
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
          <Form.Group
            className={`selectDropDiv searchDropDiv selectDropDivTop
            ${productValue?.value ? "selectedDropDiv" : ""} 
           ${errors.productValue && !productValue?.value ? "errorDropDiv" : ""}`}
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
          </Form.Group>
        </Form>
      </ModalBody>
    </CommonModal>
  );
}