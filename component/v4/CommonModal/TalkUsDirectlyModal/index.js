import React, { useState, useRef } from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Form } from "react-bootstrap";

import CommonModal from "..";
import ModalBody from "../ModalBody";
import FloatInput from "@/component/v3/FormElements/FloatInput";

import UserIcon from "@/component/v4/Icons/UserIcon";

export default function TalkUsDirectlyModal(props) {
  const { show, handleClose } = props;
  const [phoneNumber, setPhoneNumber] = useState("");
  const [error, setError] = useState(false);
  const [success, setSuccess] = useState(false);

  const formRef = useRef(null);
  const [validated, setValidated] = useState(false);

  const handleSubmit = (event) => {
    const form = event.currentTarget;
    event.preventDefault();

    if (form.checkValidity() === false) {
      event.stopPropagation();
      setValidated(true);
      setError(true);
      return;
    }

    // ✅ Form is valid
    setValidated(true);
    setError(false);
    setSuccess(true);
  };

  const handleFormClick = () => {
    if (formRef.current) {
      formRef.current.requestSubmit();
    }
  };

  const handleModalClose = (e) => {
    setPhoneNumber("");
    setError(false);
    setSuccess(false);
    setValidated(false);
    if (formRef.current) {
      formRef.current.reset();
    }
    handleClose(e);
  };

  return (
    <CommonModal
      show={show}
      handleClose={handleModalClose}
      icon={<UserIcon />}
      title={success ? "Details Submitted!" : "Talk to us, directly."}
    >
      <ModalBody
        form={true}
        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v4/modal/Talk_Us_Directly_Img.svg `}
        imgType="full"
        description={
          success
            ? `Thank you for filling in your details, ${phoneNumber || "User Phone Number"}. Our Team of  will reach out to you shortly.`
            : "Drop your phone number, and we'll reach out to you."
        }
        btnTitle={success ? "Close Tab" : "Request a Call"}
        btnVariant={success ? "active" : "secondary"}
        handleFormClick={success ? handleModalClose : handleFormClick}
        error={error}
      >
        <Form ref={formRef} noValidate validated={validated} onSubmit={handleSubmit}>
          <FloatInput
            name="phoneNumber"
            label="Phone Number"
            type="number"
            required={true}
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            errors={error}
          />
        </Form>
      </ModalBody>
    </CommonModal>
  );
}
