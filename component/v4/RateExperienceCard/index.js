import React, { useState, useContext } from "react";
import { useSearchParams } from "next/navigation";
import { Form } from "react-bootstrap";
import StateContext from "@/StateContext";
import submitQuoteRating from "./submitQuoteRating";

import ShieldIcon from "@/component/v4/ShieldIcon";

import style from "./style.module.css";

const RATING_OPTIONS = [
  { value: "excellent", emoji: "🤩", label: "Excellent" },
  { value: "good", emoji: "😀", label: "Good" },
  { value: "bad", emoji: "☹️", label: "Bad" },
];

export default function RateExperienceCard({ 
  customClass, 
  journeyType = "",
  quoteUuid = "",
 }) {
  const { insurerQuoteDetails } = useContext(StateContext);
  const searchParams = useSearchParams();

  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const queryQuoteUuid = searchParams.get("quote_uuid");

  const getQuoteUuid = () => {
    if (quoteUuid) return quoteUuid;
    if (insurerQuoteDetails?.quote_uuid) return insurerQuoteDetails.quote_uuid;
    if (queryQuoteUuid) return queryQuoteUuid;
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!rating) return;

    setLoading(true);
    const saved = await submitQuoteRating({ quoteUuid: getQuoteUuid(), rating, journeyType });
    if (saved) setSubmitted(true);
    setLoading(false);
  };

  const handleCancel = () => {
    setRating("");
    setSubmitted(false);
  };

  return (
    <div className={`${style.rateExprncCol} ${customClass}`}>
      {!submitted ? (
        <>
          {/* ── Header row ── */}
          <div className={style.rateExprncTop}>
            <div className={style.rateExprncText}>
              <h4 className={style.rateTitle}>
                Rate Your<br />Experience
              </h4>
              <p className={style.rateSub}>Your rating will help us do better</p>
            </div>
            <ShieldIcon />
          </div>

          <Form id="rating-experience-form" onSubmit={handleSubmit}>
            {/* ── Rating options ── */}
            <div className={style.rateExprncRadio}>
              {RATING_OPTIONS.map(({ value, emoji, label }) => (
                <label key={value} htmlFor={value} className={style.rateOption}>
                  <input
                    id={value}
                    name="rating"
                    type="radio"
                    value={value}
                    checked={rating === value}
                    onChange={(e) => setRating(e.target.value)}
                  />
                  <span className={style.rateOptionLabel}>
                    <span className={style.rateOptionEmoji}>{emoji}</span>
                    {label}
                  </span>
                </label>
              ))}
            </div>

            {/* ── Submit ── */}
            <div className={style.rateExprncBtn}>
              <button
                id="rating-experience-submit-button"
                type="submit"
                className={style.rateSubmitBtn}
                disabled={!rating || loading}
              >
                {loading ? "Submitting..." : "Submit"}
              </button>
            </div>
          </Form>
        </>
      ) : (
        <>
          {/* ── Submitted state ── */}
          <div className={style.rateExprncTop}>
            <div className={style.rateExprncText}>
              <h4 className={style.rateTitle}>Review Submitted!</h4>
              <p className={style.rateSub}>
                Thank you for your feedback. We will use it to improve our service.
              </p>
            </div>
            <ShieldIcon />
          </div>

          <div className={style.rateExprncBtn}>
            <button
              id="rating-experience-cancel-button"
              type="button"
              className={`${style.rateSubmitBtn} ${style.rateSubmitBtnGhost}`}
              onClick={handleCancel}
            >
              Cancel and Review Again
            </button>
          </div>
        </>
      )}
    </div>
  );
}
