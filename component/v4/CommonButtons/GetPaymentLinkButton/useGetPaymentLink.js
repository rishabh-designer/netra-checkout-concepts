import React, { useContext, useState } from "react";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";
import StateContext from "@/StateContext";
import SuccessModal from "@/component/v3/Modal/SuccessModal";
import { createLeadSquareRequirement } from "@/services/quoteService";
import {
  MIXPANEL_THANK_YOU_ACTIONS,
  trackThankYouPageAction,
} from "@/utils/analytics/mixpanel";

/**
 * Requests a payment link for the selected quote, asking the user to verify
 * their email first if needed. Render the returned `modals` once.
 */
export default function useGetPaymentLink({ journeyType = "" } = {}) {
  const [isLoading, setIsLoading] = useState(false);
  const { currentClient } = useContext(StateContext);
  const [showEmailVerify, setShowEmailVerify] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const request = async () => {
    if (journeyType) {
      trackThankYouPageAction({
        action: MIXPANEL_THANK_YOU_ACTIONS.GET_PAYMENT_LINK,
        journeyType,
      });
    }
    if (!currentClient.email || !currentClient.isEmailVerified) {
      setIsLoading(true);
      setShowEmailVerify(true);
      setTimeout(() => setIsLoading(false), 3000);
    } else {
      try {
        setIsLoading(true);
        const _selected_quote = JSON.parse(
          sessionStorage.getItem("_selected_quote")
        );
        const payload = {
          quote_item_uuid: _selected_quote?.quote_item_uuid,
          action_type: "payment-link",
        };
        const response = await createLeadSquareRequirement(payload);
        setShowSuccessModal(true);
        if (!response.leadProspectId) {
          console.error("Failed to send payment link:", response.message);
        }
      } catch (error) {
        console.error("Error sending payment link:", error);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const modals = (
    <>
      <ReviewConfirmModal
        show={showEmailVerify}
        handleClose={() => setShowEmailVerify(false)}
        handleSubmit={() => setShowEmailVerify(false)}
      />
      <SuccessModal
        show={showSuccessModal}
        handleClose={() => setShowSuccessModal(false)}
        heading="We Are Sending A Payment Link"
        description="A payment link will be sent to your email shortly"
        imageURL="Payment_Link_Success.webp"
      />
    </>
  );

  return { request, isLoading, modals };
}
