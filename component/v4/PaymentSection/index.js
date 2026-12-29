import React from "react";

import { Container, Row, Col } from "react-bootstrap";

import HeaderPlain from "@/component/v3/HeaderPlain";
import PaymentStatusCard from "@/component/v4/PaymentStatusCard";
import PaymentProductCard from "@/component/v4/PaymentProductCard";
import PaymentImageCard from "@/component/v4/PaymentImageCard";
import PaymentTalkExpertCard from "@/component/v4/PaymentTalkExpertCard";
import PaymentInfoCard from "@/component/v4/PaymentInfoCard";
import PaymentIconCard from "@/component/v4/PaymentIconCard";
import NeedHelpCard from "@/component/v4/NeedHelpCard";

import PaymentStatusSkeleton from "@/component/v4/PaymentStatusCard/PaymentStatusSkeleton";
import PaymentInfoSkeleton from "@/component/v4/CommonSkeleton/PaymentInfoSkeleton";
import QuoteDisclaimerFooter from "@/component/v4/QuoteDisclaimerFooter";

import style from "./style.module.css";
import { PAYMENT_STATUS } from "@/utils";

export default function PaymentSection({
  paymentStatus = PAYMENT_STATUS.LOADING,
  ...props
}) {
  return (
    <>
      <HeaderPlain
        talkExpert={paymentStatus !== PAYMENT_STATUS.SUCCESS}
        activeDashboardBtn={paymentStatus === PAYMENT_STATUS.SUCCESS}
        dashboardHref="/dashboard/policies"
      />

      <section className={style.pymntBlock}>
        <div className={style.pymntContainer}>
            {paymentStatus === PAYMENT_STATUS.LOADING ? (
              <PaymentStatusSkeleton />
            ) : (
              <PaymentStatusCard paymentStatus={paymentStatus} {...props} />
            )}
            <div className={style.paymentRMRow}>
              <Row className="g-4">
                {paymentStatus === PAYMENT_STATUS.LOADING && (
                  <>
                    <Col lg={6}>
                      <PaymentInfoSkeleton />
                    </Col>
                    <Col lg={6}>
                      <PaymentInfoSkeleton />
                    </Col>
                  </>
                )}

                {paymentStatus === PAYMENT_STATUS.SUCCESS && (
                  <>
                    <Col lg={6}>
                      <PaymentTalkExpertCard />
                    </Col>
                    <Col lg={6}>
                      <PaymentProductCard />
                    </Col>
                  </>
                )}

                {(paymentStatus === PAYMENT_STATUS.PENDING || paymentStatus === PAYMENT_STATUS.IN_PROGRESS) && (
                  <>
                    <Col lg={4}>
                      <PaymentInfoCard
                        title="Confirming Your Payment Shortly"
                        description={[
                          "Your payment is being processed & may take a few minutes.",
                          "Please do not refresh or close this page, it will update on its own.",
                          "For any assistance, feel free to contact us.",
                        ]}
                      />
                    </Col>
                    <Col lg={4}>
                      <PaymentIconCard description="We will email you shortly with your payment status" />
                    </Col>
                    <Col lg={4}>
                      <NeedHelpCard customClass="h-100" />
                    </Col>
                  </>
                )}

                {paymentStatus === PAYMENT_STATUS.FAILED && (
                  <>
                    <Col lg={6}>
                      <PaymentInfoCard
                        variant="failed"
                        title="Payment Was Unsuccessful"
                        description={[
                          "Unfortunately, your payment did not go through. We apologise for the inconvenience.",
                          "Our support team is available if you need help.",
                        ]}
                        note="If any amount is debited, a refund will be processed in 48 hours & credited in 5–7 working days"
                      />
                    </Col>
                    <Col lg={6}>
                      <NeedHelpCard customClass="h-100" />
                    </Col>
                  </>
                )}
              </Row>
            </div>
        </div>
        <QuoteDisclaimerFooter white />
      </section>
    </>
  );
}
