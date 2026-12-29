import React, { useContext, useState } from "react";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";
import StateContext from "@/StateContext";
import SuccessModal from "@/component/v3/Modal/SuccessModal";
import { sendPricingQuoteEmail } from "@/services/quoteService";
import { toast } from "react-toastify";

/**
 * Emails the quote, asking the user to verify their email first if needed.
 * Render the returned `modals` once.
 */
export default function useEmailQuote({ quoteUuid }) {
  const [isLoading, setIsLoading] = useState(false);
  const { currentClient } = useContext(StateContext);
  const [showEmailVerify, setShowEmailVerify] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);

  const sendEmailQuote = async () => {
    if (!quoteUuid) {
      toast.error("Quote UUID not found");
      return;
    }

    try {
      setIsLoading(true);
      await sendPricingQuoteEmail({ quote_uuid: quoteUuid });
      setShowSuccessModal(true);
    } catch (error) {
      console.error("Error sending email quote:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const request = () => {
    if (!currentClient?.email || !currentClient?.isEmailVerified) {
      setIsLoading(true);
      setShowEmailVerify(true);
      setTimeout(() => setIsLoading(false), 3000);
    } else {
      sendEmailQuote();
    }
  };

  const handleSubmitReviewConfirm = async ({ isEmailVerified }) => {
    setShowEmailVerify(false);
    if (isEmailVerified) {
      await sendEmailQuote();
    }
  };

  const modals = (
    <>
      <ReviewConfirmModal
        show={showEmailVerify}
        handleClose={() => setShowEmailVerify(false)}
        handleSubmit={handleSubmitReviewConfirm}
      />
      <SuccessModal
        show={showSuccessModal}
        handleClose={() => setShowSuccessModal(false)}
        heading="Quotes Sent to Your Email"
        description="Please check your inbox for your quotes"
        imageURL="quote_send.webp"
      />
    </>
  );

  return { request, isLoading, modals };
}
