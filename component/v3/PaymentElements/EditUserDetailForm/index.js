import React, { useContext, useState } from "react";

import { Row, Col, Form, FloatingLabel, ProgressBar } from "react-bootstrap";

import FormCard from "@/component/v3/FormElements/FormCard";
import FormBody from "@/component/v3/FormElements/FormBody";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import ButtonItem from "@/component/v3/Button";

import ArrowRight from "@/component/v3/Icons/ArrowRight";

import form from "@/assets/css/form.module.css";
import progress from "@/assets/css/progress.module.css";
import StateContext from "@/StateContext";
import {
  updateAlternateContactPersonDetails,
  updateUserDetails,
} from "@/services/paymentService";
import { toast } from "react-toastify";
import { useSearchParams } from "next/navigation";

export default function EditUserDetailForm(props) {
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");

  const {
    formCardClass,
    formBodyClass,
    fromProgressClass,
    formButtonClass,
    user_name,
    company_name,
    company_uuid,
    handleClose,
    handleCloseAlternateContactPerson,
  } = props;
  const { currentClient, setCurrentClient } = useContext(StateContext);

  const [userDetails, setUserDetails] = useState({
    user_name,
    company_uuid,
    company_name,
  });

  const [alternateContactPerson, setAlternateContactPerson] = useState(false);
  const [alternateContactConfirm, setAlternateContactConfirm] = useState(false);

  const [alternateContactPersonDetails, setAlternateContactPersonDetails] =
    useState({
      buyer_name: "",
      buyer_email: "",
      buyer_mobile: "",
    });

  const [errors, setErrors] = useState({
    user_name: "",
    company_name: "",
  });

  const validate = () => {
    let valid = true;
    const newErrors = {
      user_name: "",
      company_name: "",
    };

    const name = userDetails.user_name.trim();
    const company = userDetails.company_name.trim();

    if (!name) {
      newErrors.user_name = "Name is required";
      valid = false;
    } else if (name.length < 3) {
      newErrors.user_name = "Name must be at least 3 characters";
      valid = false;
    }

    if (!company) {
      newErrors.company_name = "Business name is required.";
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleNameChange = (e) => {
    const input = e.target.value;

    // Only allow letters and spaces
    const filtered = input.replace(/[^A-Za-z\s]/g, "");

    setUserDetails((prev) => ({
      ...prev,
      user_name: filtered,
    }));

    // Optional: live validation cleanup
    if (filtered.length >= 3) {
      setErrors((prev) => ({ ...prev, user_name: "" }));
    }
  };

  const handleInputChangeAlternate = (e) => {
    const { value, name } = e.target;

    setAlternateContactPersonDetails({
      ...alternateContactPersonDetails,
      [name]: value,
    });
  };

  const handleContinue = async () => {
    if (!validate()) return;

    const res = await updateUserDetails({
      user_name: userDetails.user_name,
      company_uuid: userDetails.company_uuid,
      company_name: userDetails.company_name,
    });

    await updateAlternateContactPersonDetails({
      buyer_name: userDetails.user_name,
      buyer_email: currentClient.email,
      buyer_mobile: currentClient.mobile,
      quote_uuid,
    });

    if (res) {
      if (res.status === 400) {
        toast.error(res.message);
      } else {
        toast.success("User details updated successfully");
        setCurrentClient({
          ...currentClient,
          name: userDetails.user_name,
          companyName: userDetails.company_name,
        });
        handleClose();
      }
    }
  };

  const validateAlternateContact = () => {
    const { buyer_name, buyer_email, buyer_mobile } =
      alternateContactPersonDetails;
    const newErrors = {
      buyer_name: "",
      buyer_email: "",
      buyer_mobile: "",
    };

    // Validate name
    if (!buyer_name.trim()) {
      newErrors.buyer_name = "Name is required.";
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!buyer_email.trim()) {
      newErrors.buyer_email = "Email is required.";
    } else if (!emailRegex.test(buyer_email)) {
      newErrors.buyer_email = "Invalid email format.";
    }

    // Validate mobile
    const mobileRegex = /^\d{10}$/;
    if (!buyer_mobile.trim()) {
      newErrors.buyer_mobile = "Mobile number is required.";
    } else if (!mobileRegex.test(buyer_mobile)) {
      newErrors.buyer_mobile = "Mobile number must be 10 digits.";
    }

    setErrors(newErrors);

    // Return boolean for convenience
    return Object.values(newErrors).every((err) => err === "");
  };

  const handleSaveAlternateContact = async () => {
    if (validateAlternateContact()) {
      const res = await updateAlternateContactPersonDetails({
        ...alternateContactPersonDetails,
        quote_uuid,
      });

      if (res) {
        if (res.status === 400) {
          toast.error(res.message);
        } else {
          toast.success(
            "Alternate Contact Person Details Updated Successfully!"
          );
          handleCloseAlternateContactPerson(res);
        }
      }
    }
  };

  return (
    <>
      <FormCard customClass={formCardClass}>
        <div
          className={`${progress.progressDiv} ${progress.editProgress} ${progress.smallProgress} ${progress.noLabel} ${progress.warning} ${fromProgressClass}`}
        >
          <ProgressBar now={50} />
        </div>
        <FormBody customClass={formBodyClass}>
          <div className={form.commonForm}>
            <Form id="editUserDetailForm">
              <Form.Group className="mb-4">
                <Form.Label
                  htmlFor={"someoneElse"}
                  className={`${form.formLabel}`}
                >
                  Whose contact details should we use for policy communication?
                </Form.Label>
                <div className={`${form.formCheckRadioGroup}`}>
                  <div
                    onClick={() => {
                      setAlternateContactPerson(false);
                    }}
                  >
                    <Form.Check
                      inline
                      type="radio"
                      id={"Myself"}
                      name={"Myself"}
                      checked={!alternateContactPerson}
                      label={"Myself"}
                      value={"Myself"}
                      className={`${form.formCheckRadio}`}
                    />
                  </div>
                  <div
                    onClick={() => {
                      setAlternateContactPerson(true);
                    }}
                  >
                    <Form.Check
                      inline
                      type="radio"
                      id={"Someone else"}
                      name={"Someone else"}
                      checked={alternateContactPerson}
                      label={"Someone else"}
                      value={"Someone else"}
                      className={`${form.formCheckRadio}`}
                    />
                  </div>
                </div>
              </Form.Group>

              {alternateContactPerson ? (
                <>
                  <FloatInput
                    name="buyer_name"
                    label="Contact Person’s Full Name"
                    type="text"
                    required={true}
                    customClass="mb-4"
                    value={alternateContactPersonDetails.buyer_name}
                    onChange={handleInputChangeAlternate}
                    isInvalid={!!errors.buyer_name}
                    errors={errors.buyer_name}
                  />
                  <FloatInput
                    name="buyer_mobile"
                    label="Contact Person’s Mobile Number"
                    type="number"
                    required={true}
                    customClass="mb-4"
                    onChange={handleInputChangeAlternate}
                    value={alternateContactPersonDetails.buyer_mobile}
                    isInvalid={!!errors.buyer_mobile}
                    errors={errors.buyer_mobile}
                  />
                  <FloatInput
                    name="buyer_email"
                    label="Contact Person’s Email Address"
                    type="email"
                    required={true}
                    customClass="mb-4"
                    onChange={handleInputChangeAlternate}
                    value={alternateContactPersonDetails.buyer_email}
                    isInvalid={!!errors.buyer_email}
                    errors={errors.buyer_email}
                  />
                </>
              ) : (
                <>
                  <FloatInput
                    name="nameOfBusiness"
                    label="Name of Business"
                    type="text"
                    required={true}
                    customClass="mb-4"
                    value={userDetails.company_name}
                    onChange={(e) => {
                      setUserDetails((prev) => ({
                        ...prev,
                        company_name: e.target.value,
                      }));
                    }}
                    isInvalid={!!errors.company_name}
                    errors={errors.company_name}
                  />
                  <FloatInput
                    name="name"
                    label="Name"
                    type="text"
                    required={true}
                    customClass="mb-4"
                    value={userDetails.user_name}
                    onChange={handleNameChange}
                    isInvalid={!!errors.user_name}
                    errors={errors.user_name}
                  />
                  <FloatInput
                    name="registeredMobileNumber"
                    label="Registered Mobile Number"
                    type="number"
                    required={true}
                    customClass="mb-4"
                    disabled={true}
                    value={currentClient.mobile}
                  />
                  <FloatInput
                    name="registeredMailAddress"
                    label="Registered Email Address"
                    type="email"
                    required={true}
                    customClass="mb-4"
                    disabled={true}
                    value={currentClient.email}
                  />
                </>
              )}
              <div className={formButtonClass}>
                <Row>
                  <Col>
                    <hr
                      className={alternateContactPerson ? "m-0" : "mb-4"}
                    ></hr>
                    {alternateContactPerson && (
                      <Form.Check
                        inline
                        type="checkbox"
                        id={`checkbox`}
                        name={"permission"}
                        label={
                          "I confirm I have permission to use the alternate contact’s information for policy communication."
                        }
                        onChange={() => {
                          setAlternateContactConfirm(!alternateContactConfirm);
                        }}
                        checked={alternateContactConfirm}
                        className="m-3"
                        required
                      />
                    )}
                  </Col>
                </Row>
                <Row className="align-items-center">
                  <Col md={12}>
                    <ButtonItem
                      id="user-details-save-changes-btn"
                      title="Save Changes"
                      variante="orange"
                      size="medium"
                      disabled={
                        alternateContactPerson
                          ? !alternateContactConfirm
                          : false
                      }
                      rightIcon={<ArrowRight />}
                      className="w-100"
                      onClick={
                        alternateContactPerson && alternateContactConfirm
                          ? handleSaveAlternateContact
                          : handleContinue
                      }
                    />
                  </Col>
                </Row>
              </div>
            </Form>
          </div>
        </FormBody>
      </FormCard>
    </>
  );
}
