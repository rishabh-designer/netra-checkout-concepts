import React from "react";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";

import { Row, Col, Form } from "react-bootstrap";

import StepsContainer from "@/component/v3/PaymentElements/StepsCard/StepsContainer";
import FormTipsBadge from "@/component/v4/FormElements/FormTipsBadge";
import SwitchFilterButton from "@/component/v4/FormElements/Filters/SwitchFilterButton";
import FloatInput from "@/component/v3/FormElements/FloatInput";

export default function ReviewUserDetails({ isReview, isRetry }) {
  const {
    userDetails,
    alternateContactPerson,
    alternateContactPersonDetails,
    errors,
    handleStep1Change,
    isSoleProprietor,
    isSoleHaveGST,
  } = usePurchaseFlow();

  if (!userDetails?.mobile) return null;

  return (
    <StepsContainer title="Primary Policy Details" isReview={isReview}>
      <FormTipsBadge
        text={
          isRetry
            ? "Please re-check your details & ensure your name/company matches your KYC document/PAN card. This way, you can get your policy faster."
            : "These details will be shown on your policy & used for communication. You can purchase the policy in another person’s name by selecting the option below."
        }
      />
      <Form id="editUserDetailForm">
        {!isRetry && (
          <SwitchFilterButton
            id="someoneElse"
            label="Buy in Another Person's Name"
            onChange={(event) =>
              handleStep1Change(
                "alternateContactPerson",
                !alternateContactPerson
              )
            }
            value={alternateContactPerson}
            variant={3}
            customClassName="mb-4"
          />
        )}
        <div className="pt-2">
          {alternateContactPerson ? (
            <Row className="g-4">
              {/* when sole proprietor is yes and  gst is no  then not show company name */}
              {!(isSoleProprietor && !isSoleHaveGST) && isRetry ? null : (
                <Col md={isReview ? 12 : 6} lg={isReview ? 12 : 12} xl={isReview ? 12 : 6}>
                  <FloatInput
                    name="buyer_name"
                    label="Full Name As Per PAN"
                    type="text"
                    required={true}
                    value={alternateContactPersonDetails.buyer_name}
                    // onChange={(e) => handleStep1Change("buyer_name", e)}
                    onChange={(e) => {
                      // Remove everything except letters & spaces
                      let value = e.target.value.replace(/[^a-zA-Z\s]/g, "");

                      // Capitalize first letter of each word
                      value = value
                        .toLowerCase()
                        .replace(/\b\w/g, (char) => char.toUpperCase());

                      handleStep1Change("buyer_name", { target: { value } });
                    }}
                    isInvalid={!!errors.buyer_name}
                    errors={errors.buyer_name}
                    customClass="mb-0"
                  />
                </Col>
              )}
              {isSoleProprietor && !isSoleHaveGST ? null : (
                <Col md={isRetry ? 12 : 6} lg={isRetry ? 12 : 12} xl={isRetry ? 12 : 6}>
                  <FloatInput
                    name="nameOfBusiness"
                    label={
                      isSoleProprietor && isSoleHaveGST
                        ? "Trade Name As Per GSTIN"
                        : "Company Name As Per PAN Or GSTIN"
                    }
                    type="text"
                    required={true}
                    value={userDetails.company_name}
                    // onChange={(e) => {
                    //   handleStep1Change("company_name", e);
                    // }}
                    onChange={(e) => {
                      // Allow letters, numbers, spaces, and dots in company names
                      const onlyTextAndNumbers = e.target.value.replace(
                        /[^a-zA-Z0-9.\s]/g,
                        ""
                      );
                      handleStep1Change("company_name", {
                        target: { value: onlyTextAndNumbers },
                      });
                    }}
                    shieldIcon={true}
                    isInvalid={!!errors.company_name}
                    errors={errors.company_name}
                    customClass="mb-0"
                  />
                </Col>
              )}
              {!isRetry && (
                <Col md={6} lg={12} xl={6}>
                  <FloatInput
                    name="buyer_mobile"
                    label="Mobile Number"
                    type="number"
                    required={true}
                    // onChange={(e) => handleStep1Change("buyer_mobile", e)}
                    onChange={(e) => {
                      let value = e.target.value;
                      if (value.length > 10) {
                        value = value.slice(0, 10);
                      }
                      handleStep1Change("buyer_mobile", { target: { value } });
                    }}
                    value={alternateContactPersonDetails.buyer_mobile}
                    prefix="+91"
                    shieldIcon={true}
                    isInvalid={!!errors.buyer_mobile}
                    errors={errors.buyer_mobile}
                    customClass="mb-0"
                  />
                </Col>
              )}
              {!isRetry && (
                <Col md={6} lg={12} xl={6}>
                  <FloatInput
                    key={"buyer_email"}
                    name="buyer_email"
                    label="Email Address"
                    type="email"
                    required={true}
                    onChange={(e) => handleStep1Change("buyer_email", e)}
                    value={alternateContactPersonDetails.buyer_email}
                    isInvalid={!!errors.buyer_email}
                    errors={errors.buyer_email}
                    customClass="mb-0"
                  />
                </Col>
              )}
            </Row>
          ) : (
            <Row className="g-4">
              {/* when sole proprietor is yes and  gst is no  then not show company name */}
              {!(isSoleProprietor && !isSoleHaveGST) && isRetry ? null : (
                <Col md={isReview ? 12 : 6} lg={isReview ? 12 : 12} xl={isReview ? 12 : 6}>
                  <FloatInput
                    name="name"
                    label="Full Name As Per PAN"
                    type="text"
                    required={true}
                    value={userDetails.user_name}
                    onChange={(e) => {
                      // Remove everything except letters & spaces
                      let value = e.target.value.replace(/[^a-zA-Z\s]/g, "");

                      // Capitalize first letter of each word
                      value = value
                        .toLowerCase()
                        .replace(/\b\w/g, (char) => char.toUpperCase());

                      handleStep1Change("user_name", { target: { value } });
                    }}
                    isInvalid={!!errors.user_name}
                    errors={errors.user_name}
                    customClass="mb-0"
                  />
                </Col>
              )}
              {isSoleProprietor && !isSoleHaveGST ? null : (
                <Col md={isRetry ? 12 : 6} lg={isRetry ? 12 : 12} xl={isRetry ? 12 : 6}>
                  <FloatInput
                    name="nameOfBusiness"
                    label={
                      isSoleProprietor && isSoleHaveGST
                        ? "Trade Name As Per GSTIN"
                        : "Company Name As Per PAN Or GSTIN"
                    }
                    type="text"
                    required={true}
                    value={userDetails.company_name}
                    // onChange={(e) => {
                    //   handleStep1Change("company_name", e);
                    // }}
                    onChange={(e) => {
                      // Allow letters, numbers, spaces, and dots in company names
                      const onlyTextAndNumbers = e.target.value.replace(
                        /[^a-zA-Z0-9.\s]/g,
                        ""
                      );
                      handleStep1Change("company_name", {
                        target: { value: onlyTextAndNumbers },
                      });
                    }}
                    shieldIcon={true}
                    isInvalid={!!errors.company_name}
                    errors={errors.company_name}
                    customClass="mb-0"
                  />
                </Col>
              )}
              {!isRetry && (
                <Col md={6} lg={12} xl={6}>
                  <FloatInput
                    name="registeredMobileNumber"
                    label="Mobile Number"
                    type="number"
                    required={true}
                    disabled={true}
                    // onChange={(e) => {
                    //   handleStep1Change("mobile", e);
                    // }}
                    onChange={(e) => {
                      let value = e.target.value;
                      if (value.length > 10) {
                        value = value.slice(0, 10);
                      }
                      handleStep1Change("buyer_mobile", { target: { value } });
                    }}
                    prefix="+91"
                    shieldIcon={true}
                    value={userDetails.mobile}
                    customClass="mb-0"
                  />
                </Col>
              )}
              {!isRetry && (
                <Col md={6} lg={12} xl={6}>
                  <FloatInput
                    name="registeredMailAddress"
                    key="registeredMailAddress"
                    label="Email Address"
                    type="email"
                    required={true}
                    onChange={(e) => {
                      handleStep1Change("email", e);
                    }}
                    value={userDetails.email}
                    customClass="mb-0"
                    isInvalid={!!errors.email}
                    errors={errors.email}
                  />
                </Col>
              )}
            </Row>
          )}
        </div>
      </Form>
    </StepsContainer>
  );
}
