import React, { useEffect, useState } from "react";
import { Modal, Row, Col } from "react-bootstrap";
import CrossIcon from "@/component/v4/Icons/CrossIcon";
import FloatInput from "@/component/v3/FormElements/FloatInput";
import useBootstrapModalScrollRecovery from "@/component/utils/useBootstrapModalScrollRecovery";
import dayjs from "dayjs";
import style from "./style.module.css";

export default function RemovePOCModal(props) {
  const {
    show,
    handleClose,
    handleRemove,
    pocDetails,
    currentOffice,
    scope = "company",
  } = props;
  const [comments, setComments] = useState("");
  const [commentsError, setCommentsError] = useState("");

  useBootstrapModalScrollRecovery(show);

  const isActive =
    scope === "poc"
      ? Boolean(pocDetails?.is_active ?? pocDetails?.isActive ?? true)
      : Boolean(currentOffice?.is_active);

  const pocName = pocDetails?.name || "";
  const addedOn = dayjs(pocDetails?.createdAt || pocDetails?.createAt).format("DD-MMM-YYYY");
  const lastActive = pocDetails?.lastLogin
    ? dayjs(pocDetails.lastLogin).format("DD-MMM-YYYY")
    : "N/A";
  const registeredCompany = scope === "company" ? currentOffice?.company?.companyName || "" : "";
  const role = scope === "company" ? currentOffice?.role?.role || "" : "";

  useEffect(() => {
    setComments("");
    setCommentsError("");
  }, [show, scope, currentOffice?.id, pocDetails?.id]);

  const handleModalClose = () => {
    setComments("");
    setCommentsError("");
    handleClose?.();
  };

  const handleConfirm = () => {
    if (scope === "company" && !comments.trim()) {
      setCommentsError("Reason is required.");
      return;
    }
    setCommentsError("");
    handleRemove(comments.trim(), !isActive, scope);
  };


  return (
    <Modal show={show} centered className={style.modalOuter}>
      <Modal.Body className={style.modalBody}>

        <div className={style.modalHdr}>
          <div className={style.modalHdrRow}>
            <h3 className={`${style.modalTitle} ${!isActive ? style.modalTitleActivate : ""}`}>
              {isActive ? "Remove a Collaborator" : "Activate a Collaborator"}
            </h3>
            <button
              type="button"
              className={style.closeBtn}
              onClick={handleModalClose}
              aria-label="Close"
            >
              <CrossIcon />
            </button>
          </div>
          <p className={style.modalDesc}>
            {isActive
              ? "Please make sure this is the correct POC you are removing by checking their details"
              : "Review the details before setting this member as active"}
          </p>
        </div>

        <div className={style.stackFields}>
          <Row className="g-4">
            <Col md={6}>
              <div className={style.fieldRow}>
                <span className={style.fieldLabel}>Name:</span>
                <span className={style.fieldValue}>{pocName || "N/A"}</span>
              </div>
              <div className={style.fieldRow}>
                <span className={style.fieldLabel}>Email Address:</span>
                <span className={style.fieldValue}>{pocDetails?.email || "N/A"}</span>
              </div>
              {role ? (
                <div className={style.fieldRow}>
                  <span className={style.fieldLabel}>Role:</span>
                  <span className={style.fieldValue}>{role}</span>
                </div>
              ) : null}
              <div className={style.fieldRow}>
                <span className={style.fieldLabel}>Added on:</span>
                <span className={style.fieldValue}>{addedOn}</span>
              </div>
            </Col>
            <Col md={6}>
              <div className={style.fieldRow}>
                <span className={style.fieldLabel}>Phone Number:</span>
                <span className={style.fieldValue}>{pocDetails?.mobile ? `+91-${pocDetails.mobile}` : "N/A"}</span>
              </div>
              {registeredCompany ? (
                <div className={style.fieldRow}>
                  <span className={style.fieldLabel}>Registered Company:</span>
                  <span className={style.fieldValue}>{registeredCompany}</span>
                </div>
              ) : null}
              <div className={style.fieldRow}>
                <span className={style.fieldLabel}>Last Active:</span>
                <span className={style.fieldValue}>{lastActive}</span>
              </div>
            </Col>
          </Row>

          {scope === "company" && (
            <>
              <div className={style.fieldDivider} />
              <FloatInput
                label="Reason"
                name="comments"
                type="text"
                as="textarea"
                value={comments}
                required={true}
                placeholder={
                  isActive
                    ? 'Please mention a reason for removing the collaborator. For Example: "No longer in company" or "Added by Mistake"'
                    : "Enter reason for activation"
                }
                onChange={(e) => {
                  setComments(e.target.value);
                  if (commentsError && e.target.value.trim()) setCommentsError("");
                }}
                isAlwaysFloat={true}
                errors={commentsError}
              />
            </>
          )}
        </div>

        <div className={style.modalFooter}>
          <div className={style.dividerRow}>
            <span className={style.dividerLine} />
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="7" viewBox="0 0 18 7" fill="none" aria-hidden="true">
              <path fillRule="evenodd" clipRule="evenodd" d="M3.02753 2.65843C3.40811 2.65843 3.71662 2.34991 3.71662 1.96934C3.71662 1.58876 4.02514 1.28025 4.40571 1.28025H5.90462C6.25801 1.28025 6.54449 0.993768 6.54449 0.640378C6.54449 0.286989 6.83097 0.000509739 7.18436 0.000509739L9.94443 0.000509739C10.2978 0.000509739 10.5843 0.286989 10.5843 0.640378C10.5843 0.993768 10.8708 1.28025 11.2242 1.28025H13.0463C13.4268 1.28025 13.7354 1.58876 13.7354 1.96934C13.7354 2.34991 14.0439 2.65843 14.4244 2.65843H16.3084C16.7615 2.65843 17.1288 3.02571 17.1288 3.47877C17.1288 3.93183 16.7615 4.29912 16.3084 4.29912H14.4244C14.0439 4.29912 13.7354 4.60763 13.7354 4.9882C13.7354 5.36878 13.4268 5.67729 13.0463 5.67729H11.2242C10.8708 5.67729 10.5843 5.96377 10.5843 6.31716C10.5843 6.67055 10.2978 6.95703 9.94443 6.95703L7.18436 6.95703C6.83097 6.95703 6.54449 6.67055 6.54449 6.31716C6.54449 5.96377 6.25801 5.67729 5.90462 5.67729H4.40571C4.02514 5.67729 3.71662 5.36878 3.71662 4.9882C3.71662 4.60763 3.40811 4.29912 3.02754 4.29912H0.820346C0.367282 4.29912 0 3.93183 0 3.47877C0 3.02571 0.367281 2.65843 0.820345 2.65843H3.02753ZM6.94847 3.46262C6.94847 3.85211 7.26422 4.16786 7.65371 4.16786H9.55588C9.94537 4.16786 10.2611 3.85211 10.2611 3.46262C10.2611 3.07313 9.94537 2.75738 9.55588 2.75738H7.65371C7.26422 2.75738 6.94847 3.07313 6.94847 3.46262Z" fill="#FF7700"/>
            </svg>
            <span className={style.dividerLine} />
          </div>
          <button
            type="button"
            className={`${style.ctaBtn} ${!isActive ? style.ctaBtnActivate : ""}`}
            onClick={handleConfirm}
          >
            {isActive ? `Remove ${pocName}` : `Activate ${pocName}`}
          </button>
        </div>

      </Modal.Body>
    </Modal>
  );
}
