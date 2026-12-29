import React from "react";

import PaymentStatusHeading from "@/component/v3/PaymentElements/PaymentStatusHeading";
import PaymentStatusAlert from "@/component/v3/PaymentElements/PaymentStatusAlert";
import PaymentContactSupport from "@/component/v3/PaymentElements/PaymentContactSupport";

export default function PaymentFailedCard() {
  return (
    <>
      <div className="d-none d-lg-block">
        <PaymentStatusHeading
          title="Your Payment Could Not Be Completed. Here’s What to Do."
          description="It appears that your recent payment attempt was unsuccessful. We apologize for the inconvenience and appreciate your patience. For any questions or concerns, feel free to reach out to our support team."
        />
      </div>
      {/* <div className="d-lg-none">
        <PaymentStatusHeading
          description="It appears that your recent payment attempt was unsuccessful. We apologise for the inconvenience and appreciate your patience. For any questions or concerns, feel free to reach out to our support team."
        />
      </div> */}
      <PaymentStatusAlert
        description="In case amount is debited from your account, refund will be initiated within 48 hours and credited to your account within 5-7 days."
        fill={true}
        customClass="mt-4 mt-xl-5"
      />
      <PaymentContactSupport
        customClass="mt-4 mt-xl-5"
      />
    </>
  );
}
