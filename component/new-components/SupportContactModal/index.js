import { SUPPORT_PHONE } from "@/constant";
import React, { useState } from "react";
import dayjs from "dayjs";

import ContentModal from "@/component/new-components/ContentModal";
import ScheduleCallModal from "@/component/v3/Modal/ScheduleCallModal";
import SuccessModal from "@/component/v3/Modal/SuccessModal";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import CallIcon from "@/pages/dashboard/components/Icons/CallIcon";
import ReserveCallIcon from "@/pages/dashboard/components/Icons/ReserveCallIcon";

import styles from "./SupportContactModal.module.css";

export default function SupportContactModal({
  show = false,
  handleClose = () => {},
  title = "Contact Support",
  description = "Choose how you want to be reached out.",
  phoneNumber = SUPPORT_PHONE,
  onCallNow,
  onReserveCall,
  onScheduleSubmit,
}) {
  const [isScheduleCallOpen, setIsScheduleCallOpen] = useState(false);
  const [showScheduleCallSuccessModal, setShowScheduleCallSuccessModal] =
    useState(false);
  const [scheduleCallDetails, setScheduleCallDetails] = useState(null);

  const handleCallNow = async () => {
    await onCallNow?.();
    handleClose();
    window.location.href = `tel:${String(phoneNumber).replace(/\s+/g, "")}`;
  };

  const handleReserveCall = () => {
    onReserveCall?.();
    handleClose();
    setIsScheduleCallOpen(true);
  };

  const handleScheduleCallClose = () => {
    setIsScheduleCallOpen(false);
  };

  const handleScheduleCallSubmit = async ({ selectedDay, selectedTime }) => {
    await onScheduleSubmit?.({ selectedDay, selectedTime });
    setIsScheduleCallOpen(false);
    setScheduleCallDetails({ selectedDay, selectedTime });
    setShowScheduleCallSuccessModal(true);
  };

  const formatPhoneNumber = (value) => {
    const digits = String(value || "").replace(/\D/g, "");
    if (digits.length === 10) {
      return `+91 ${digits.slice(0, 5)} ${digits.slice(5)}`;
    }
    return value;
  };

  return (
    <>
      <ContentModal
        show={show}
        handleClose={handleClose}
        size="md"
        title={title}
        description={description}
      >
        <div className={styles.supportActionList}>
          <button
            className={styles.supportActionCard}
            type="button"
            onClick={handleCallNow}
          >
            <span className={styles.supportActionMain}>
              <span className={styles.supportActionIcon}>
                <CallIcon />
              </span>
              <span className={styles.supportActionContent}>
                <span className={`${styles.supportActionTitle} font14-m`}>
                  To Call BimaKavach Instantly
                </span>
                <span className={`${styles.supportActionSubtitle} font16-b`}>
                  {formatPhoneNumber(phoneNumber)}
                </span>
              </span>
            </span>
            <span className={styles.supportActionChevron}>
              <ArrowRight />
            </span>
          </button>

          <button
            className={styles.supportActionCard}
            type="button"
            onClick={handleReserveCall}
          >
            <span className={styles.supportActionMain}>
              <span className={styles.supportActionIcon}>
                <ReserveCallIcon />
              </span>
              <span className={styles.supportActionContent}>
                <span className={`${styles.supportActionTitle} font14-m`}>
                  To Book a Call with your Relationship Manager
                </span>
                <span className={`${styles.supportActionSubtitle} font16-b`}>
                  Schedule a Call
                </span>
              </span>
            </span>
            <span className={styles.supportActionChevron}>
              <ArrowRight />
            </span>
          </button>
        </div>
      </ContentModal>

      <ScheduleCallModal
        show={isScheduleCallOpen}
        handleClose={handleScheduleCallClose}
        handleSubmit={handleScheduleCallSubmit}
      />

      <SuccessModal
        show={showScheduleCallSuccessModal}
        handleClose={() => setShowScheduleCallSuccessModal(false)}
        heading="Call Booked!"
        description="Your call is confirmed. Please check your WhatsApp for the details."
        imageURL="scheduleCallBooked.webp"
      >
        {scheduleCallDetails?.selectedDay && (
          <div className="row mt-3">
            <div className="col d-flex flex-column">
              <label className="font16-m text-secondaryLight">Date</label>
              <span className="font18-b text-secondary">
                {dayjs(scheduleCallDetails.selectedDay.date).format(
                  "dddd, DD MMMM",
                )}
              </span>
            </div>
            <div className="col d-flex flex-column">
              <label className="font16-m text-secondaryLight">Time</label>
              <span className="font18-b text-secondary">
                {scheduleCallDetails.selectedTime}
              </span>
            </div>
          </div>
        )}
      </SuccessModal>
    </>
  );
}
