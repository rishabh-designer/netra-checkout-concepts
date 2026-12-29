import React, { useContext } from "react";

import { Row, Col } from "react-bootstrap";

import PaymentStatusHeading from "@/component/v3/PaymentElements/PaymentStatusHeading";
import ButtonItem from "@/component/v3/Button";
import WherePolicyCard from "@/component/v3/PaymentElements/WherePolicyCard";
import PaymentTalkExpertCard from "@/component/v3/PaymentElements/PaymentTalkExpertCard";
import PaymentSuccessImage from "@/component/v3/PaymentElements/PaymentSuccessImage";

import DownloadIcon from "@/component/v3/Icons/DownloadIcon";
import { downloadFile } from "@/services/dashboardService";
import PolicyGenerateCard from "../PolicyGenerateCard";
import StateContext from "@/StateContext";

export default function PaymentSuccessCard({
  riskLetter,
  policyCopy,
  policyDetails,
  nameOfProduct,
  isPolicyGenerating = false,
  completeImmediately = false,
}) {
  const { currentProduct } = useContext(StateContext);
  const handleDownload = ({ isPolicyCopy }) => {
    if (isPolicyCopy && policyCopy) {
      downloadFile(policyCopy).then((res) => window.open(res.imageUrl));
    } else if (riskLetter) {
      downloadFile(riskLetter).then((res) => window.open(res.imageUrl));
    }
  };
  return (
    <>
      {isPolicyGenerating ? (
        <>
          <PolicyGenerateCard
            nameOfProduct={nameOfProduct}
            completeImmediately={completeImmediately}
            policyDownloadClick={() => handleDownload({ isPolicyCopy: true })}
          />
        </>
      ) : (
        <>
          <div className="d-none d-lg-block">
            <PaymentStatusHeading
              title="Secured Your Business in Minutes. As Promised."
              description="Congratulations on completing the purchase of your policy. It is now active and your company is now secure. You can download your Risk Held Letter below."
            />
          </div>
          <div className="d-lg-none">
            <PaymentStatusHeading description="You are two simple steps away from accessing your policy copy. Kindly upload your signed Policy Quote and Mandate Letter to receive your Policy Copy." />
          </div>
          {riskLetter && (
            <ButtonItem
              title="Download Risk Held Letter"
              variante="secondary"
              size="medium"
              leftIcon={<DownloadIcon />}
              onClick={() => handleDownload({ isPolicyCopy: false })}
              className="w-auto mt-4"
            />
          )}
          {policyCopy && (
            <ButtonItem
              title="Download Policy Copy"
              variante="secondary"
              size="medium"
              leftIcon={<DownloadIcon />}
              onClick={() => handleDownload({ isPolicyCopy: true })}
              className="w-auto mt-4"
            />
          )}
          <Row className="g-4">
            <Col xl={10}>
              {currentProduct.id < 7 && (
                <WherePolicyCard
                  customClass="mt-4"
                  policyDetails={policyDetails}
                />
              )}
              <PaymentTalkExpertCard customClass="mt-4" />
              <PaymentSuccessImage customClass="mt-4 d-lg-none" />
            </Col>
          </Row>
        </>
      )}
    </>
  );
}
