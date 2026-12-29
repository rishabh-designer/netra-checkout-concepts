import React from "react";

import PaymentStatusHeading from "@/component/v3/PaymentElements/PaymentStatusHeading";
import PaymentStatusAlert from "@/component/v3/PaymentElements/PaymentStatusAlert";
import PaymentRefreshButton from "@/component/v3/PaymentElements/PaymentRefresshButton";
import PaymentContactSupport from "@/component/v3/PaymentElements/PaymentContactSupport";

export default function PaymentPendingCard() {
  return (
    <>
      <div className="d-none d-lg-block">
        <PaymentStatusHeading
          title="We Are Confirming Your Payment. Please Wait."
          description="Your payment is currently being processed. This may take a few minutes. Do not refresh or exit the page, we will automatically refresh the status of this page. You can contact us if you need any further assistance."
        />
      </div>
      <div className="d-lg-none">
        <PaymentStatusHeading
          description="Your payment is currently being processed. This may take a few minutes. Do not refresh or exit the page, we will automatically refresh the status of this page. You can contact us if you need any further assistance.."
        />
      </div>
      <PaymentStatusAlert
        description="We are sending a mail to you that will confirm the status of your payment. Please wait."
        customClass="mt-4 mt-xl-5"
      />
      <PaymentContactSupport
        customClass="mt-4 mt-xl-5"
      />
      {/* <PaymentRefreshButton
        customClass="mt-4 mt-xl-5"
      /> */}
    </>
  );
}
