import React, { useContext, useState } from "react";
import Image from "next/image";
import StateContext from "@/StateContext";
import moment from "moment";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import dayjs from "dayjs";

import { Col, Row } from "react-bootstrap";

import SuccessModal from "@/component/v3/Modal/SuccessModal";
import ScheduleCallModal from "@/component/v3/Modal/ScheduleCallModal";
import { createQuoteLeadSquareRequirement } from "@/services/quoteService";
import ReviewConfirmModal from "@/component/v3/Modal/ReviewConfirmModal";

import CallIcon from "@/component/v4/Icons/CallIcon";
import ArrowIcon from "@/component/v4/Icons/ArrowIcon";

import style from "./style.module.css";
import { useSearchParams } from "next/navigation";

export default function ScheduleCallButton({ isMobile }) {
  const [isLoading, setIsLoading] = useState(false);
  const { currentClient, insurerQuoteDetails } = useContext(StateContext);
  const [showScheduleCall, setShowScheduleCall] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [scheduleDetails, setScheduleDetails] = useState(null);
  const [showEmailVerify, setShowEmailVerify] = useState(false);
  const searchParams = useSearchParams();
  const quote_uuid = searchParams.get("quote_uuid");

  const getQuoteUuid = () => {
    if (insurerQuoteDetails?.quote_uuid) return insurerQuoteDetails.quote_uuid;
    if (quote_uuid) return quote_uuid;

    return null;
  };

  const handleClick = () => {
    if (!currentClient?.email || !currentClient?.isEmailVerified) {
      setIsLoading(true);
      setShowEmailVerify(true);
      setTimeout(() => setIsLoading(false), 3000);
    } else {
      setShowScheduleCall(true);
    }
  };

  const handleSubmitReviewConfirm = async () => {
    setShowEmailVerify(false);
    setShowScheduleCall(true);
  };

  const handleSubmit = async ({ selectedDay, selectedTime }) => {
    try {
      setIsLoading(true);

      // Format the date and time for the API
      const formattedDateTime =
        moment(selectedDay.date).format("YYYY-MM-DD") +
        " " +
        moment(selectedTime.split(" - ")[0], "h:mm A").format("HH:mm:ss");

      const quote_uuid = getQuoteUuid();
      if (!quote_uuid) {
        console.error("Quote UUID not found");
        setIsLoading(false);
        return;
      }

      const payload = {
        quote_uuid: quote_uuid,
        action_type: "schedule-a-call",
        value: formattedDateTime,
      };

      const response = await createQuoteLeadSquareRequirement(payload);

      if (response) {
        setScheduleDetails({ selectedDay, selectedTime });
        setShowScheduleCall(false);
        setShowSuccessModal(true);
      } else {
        // Handle error case
        console.error("Failed to schedule call:", response.message);
        // You might want to show an error modal here
      }
    } catch (error) {
      console.error("Error scheduling call:", error);
      // You might want to show an error modal here
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && handleClick()}
        className={`${style.mainBtn} ${isLoading && style.loading} ${
          isMobile && style.mobile
        }`}
      >
        {isLoading && (
          <i>
            <ArrowIcon />
          </i>
        )}
        <div className={`text-white ${style.innerBtn}`}>
          <span className="font14-b">
            {isLoading ? "Loading..." : "Schedule a Call"}
          </span>
          <i>
            {isLoading ? <div className={style.spinner}></div> : <CallIcon />}
          </i>
        </div>
        {!isLoading && (
          <i>
            <ArrowIcon />
          </i>
        )}
      </div>

      <ReviewConfirmModal
        show={showEmailVerify}
        handleClose={() => setShowEmailVerify(false)}
        handleSubmit={handleSubmitReviewConfirm}
      />

      <ScheduleCallModal
        show={showScheduleCall}
        handleClose={() => setShowScheduleCall(false)}
        handleSubmit={handleSubmit}
      />

      <SuccessModal
        show={showSuccessModal}
        handleClose={() => setShowSuccessModal(false)}
        heading="Call Booked!"
        description="Your call is confirmed. Please check your WhatsApp for the details."
        descriptionColor="#A9ACB1"
        imageURL="scheduleCallBooked.webp"
        footer={
          <>
            <p className="font14-m text-secondary text-center mb-0">
              Our IRDAI-certified experts will reach out to you
            </p>
            <Image
              src={`https://${NEXT_IMAGE_BASE_URL}/v4/icons/bimakavach-expert-small-img.webp`}
              width={138}
              height={40}
              alt="BimaKavach Experts"
              style={{ width: "138px", height: "40px", objectFit: "contain" }}
            />
          </>
        }
      >
        {scheduleDetails?.selectedDay && (
          <Row className="mt-3">
            <Col className="d-flex flex-column">
              <label className="font16-m text-secondaryLight">Date</label>
              <span className="font18-b text-secondary">
                {dayjs(scheduleDetails.selectedDay.date).format(
                  "dddd, DD MMMM"
                )}
              </span>
            </Col>
            <Col className="d-flex flex-column">
              <label className="font16-m text-secondaryLight">Time</label>
              <span className="font18-b text-secondary">
                {scheduleDetails.selectedTime}
              </span>
            </Col>
          </Row>
        )}
      </SuccessModal>
    </>
  );
}
