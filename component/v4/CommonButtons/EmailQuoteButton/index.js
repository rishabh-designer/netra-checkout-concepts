import React from "react";
import { useSearchParams } from "next/navigation";
import MailIcon from "@/component/v4/Icons/MailIcon";
import style from "./style.module.css";
import useEmailQuote from "./useEmailQuote";

export default function EmailQuoteButton({ isMobile }) {
  const searchParams = useSearchParams();
  const { request, isLoading, modals } = useEmailQuote({ quoteUuid: searchParams.get("quote_uuid") });

  return (
    <>
      {modals}

      <div
        role="button"
        tabIndex={0}
        onClick={request}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && request()}
        className={`${style.mainBtn} ${isLoading && style.loading} ${
          isMobile && style.mobile
        }`}
      >
        <div className={style.innerBtn}>
          <span>{isLoading ? "Loading..." : "Email Quotes"}</span>
          <i>
            {isLoading ? <div className={style.spinner}></div> : <MailIcon />}
          </i>
        </div>
      </div>
    </>
  );
}
