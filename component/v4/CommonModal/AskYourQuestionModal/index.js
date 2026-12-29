import React, { useState, useRef } from "react";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Form } from "react-bootstrap";

import CommonModal from "..";
import ModalBody from "../ModalBody";
import FloatInput from "@/component/v3/FormElements/FloatInput";

import UserIcon from "@/component/v4/Icons/UserIcon";

export default function AskYourQuestionModal(props) {
  const { show, handleClose } = props;
  const [name, setName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [emailAddress, setEmailAddress] = useState("");
  const [yourQuestion, setYourQuestion] = useState("");
  const [errors, setErrors] = useState({
    name: false,
    phoneNumber: false,
    emailAddress: false,
    yourQuestion: false,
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
      phoneNumber: phoneNumber.trim() === "",
      emailAddress: !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailAddress),
      yourQuestion: yourQuestion.trim() === "",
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
    setPhoneNumber("");
    setEmailAddress("");
    setYourQuestion("");
    setErrors({
      name: false,
      phoneNumber: false,
      emailAddress: false,
      yourQuestion: false,
    });
    setSuccess(false);
    setValidated(false);
    handleClose(e);
  };

  return (
    <CommonModal
      show={show}
      handleClose={handleModalClose}
      icon={<UserIcon />}
      title={success ? "Questions Submitted!" : "Submit a Question"}
    >
      <ModalBody
        form={true}
        imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v4/modal/Request_Callback_Img.svg`}
        description={
          success
            ? "We are terribly sorry for not being able to answer all your questions. Please help us by asking us a question, we will get back to you at the earliest - no spam."
            : "We are terribly sorry for not being able to answer all your questions. Please help us by asking us a question, we will get back to you at the earliest - no spam."
        }
        btnTitle={success ? "Close Tab" : "Request a Call"}
        btnVariant={success ? "active" : "secondary"}
        handleFormClick={success ? handleModalClose : handleFormClick}
        error={Object.values(errors).some(Boolean)}
        fromClass="pt-0"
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
            name="emailAddress"
            label="Email Address"
            type="email"
            required={true}
            value={emailAddress}
            onChange={(e) => setEmailAddress(e.target.value)}
            errors={errors.emailAddress}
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
            name="yourQuestion"
            label="Your Question"
            type="text"
            required={true}
            as="textarea"
            value={yourQuestion}
            onChange={(e) => setYourQuestion(e.target.value)}
            errors={errors.yourQuestion}
            customStyle={{ height: "180px" }}
          />
        </Form>
      </ModalBody>
    </CommonModal>
  );
}