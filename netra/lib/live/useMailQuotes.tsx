"use client";

import { useContext, useEffect, useState, type ReactNode } from "react";
import StateContext from "@/StateContext";
import useReviewConfirmFlow from "@/component/v3/PaymentElements/ReviewConfirmForm/useReviewConfirmFlow";
import { sendPricingQuoteEmail } from "@/services/quoteService";
import type { MailQuotesContent, NotifyReportContent } from "@netra/types/quotesPage";
import { PhoneOtpModal } from "@netra/components/features/login/PhoneOtpModal";
import { MailQuotesSent } from "@netra/components/features/quotes/MailQuotesSent";

/* eslint-disable @typescript-eslint/no-explicit-any -- the site's contexts are untyped JS */
type Any = any;

/** Matches the classic form: a new code can be requested 5 minutes after the last. */
const RESEND_AFTER_MS = 5 * 60 * 1000;

type Kind = "mail" | "notify";
type View = "intro" | "check" | "done";

export interface MailQuotes {
  /** Mail Quotes: emails the quotes, checking the email by OTP first if it isn't verified yet. */
  requestMail?: () => void;
  /** Notify Me: "sent to your WhatsApp" (UI only, nothing is sent yet), then Send to Mail. */
  requestNotify?: () => void;
  sending: boolean;
  modal: ReactNode;
}

/**
 * Mail Quotes and Notify Me on the new Quotes page. The email check is the classic one
 * (useReviewConfirmFlow: sendOTPToMail, verifyMailOTP), asked once: an address already verified
 * on the account goes straight to sending. The quotes go out with the classic API
 * (sendPricingQuoteEmail), then the popup shows "sent".
 */
export function useMailQuotes({ quoteUuid, content, notify }: { quoteUuid?: string; content?: MailQuotesContent; notify?: NotifyReportContent }): MailQuotes {
  const state = useContext(StateContext) as Any;
  const client = state.currentClient;
  const [kind, setKind] = useState<Kind | null>(null);
  const [view, setView] = useState<View>("check");
  const [sending, setSending] = useState(false);
  const open = kind !== null;
  const close = () => setKind(null);

  /** Sends the quotes; on success the popup shows "sent". */
  const send = async (): Promise<boolean> => {
    if (!quoteUuid) return false;
    setSending(true);
    try {
      await sendPricingQuoteEmail({ quote_uuid: quoteUuid });
      setView("done");
      return true;
    } catch (error) {
      // The API helper has already shown the error.
      console.error("Error sending email quote:", error);
      close();
      return false;
    } finally {
      setSending(false);
    }
  };

  const emailVerified = () => !!client?.email && !!client?.isEmailVerified;

  const flow = useReviewConfirmFlow({
    open: open && view === "check",
    isMobileVerify: false,
    onBack: close,
    // The code matched (the client is now marked verified): send.
    handleSubmit: () => void send(),
  });

  const [canResend, setCanResend] = useState(false);
  useEffect(() => {
    setCanResend(false);
    if (!flow.otpSentAt) return;
    const id = window.setTimeout(() => setCanResend(true), Math.max(0, flow.otpSentAt + RESEND_AFTER_MS - Date.now()));
    return () => window.clearTimeout(id);
  }, [flow.otpSentAt]);

  const requestMail = async () => {
    if (sending) return;
    if (emailVerified()) {
      // Nothing to check: send, then open on "sent".
      if (await send()) setKind("mail");
      return;
    }
    setView("check");
    setKind("mail");
  };

  const requestNotify = () => {
    setView("intro");
    setKind("notify");
  };

  const toMail = () => {
    if (emailVerified()) void send();
    else setView("check");
  };

  const first = String(client?.name ?? "").trim().split(/\s+/)[0] ?? "";
  const notifying = kind === "notify" && !!notify;

  const modal = content ? (
    <PhoneOtpModal
      open={open}
      onClose={close}
      mode="email"
      content={{
        ...content.popup,
        title: notifying ? notify.title : content.popup.title,
        note: (notifying ? notify.body : content.body).replace("{name}", first),
      }}
      flow={{
        step: flow.step === "otp" ? "otp" : "phone",
        phone: String(flow.contact ?? ""),
        setPhone: flow.setContact,
        phoneReady: flow.contactValid,
        phoneError: flow.contactError,
        sendOtp: flow.sendCode,
        otp: flow.otp,
        setOtp: flow.setOtpValue,
        otpError: flow.verifyError,
        verifyOtp: flow.verifyCode,
        editNumber: flow.goBack,
        canResend,
        resendOtp: flow.sendCode,
        loading: flow.loading || sending,
      }}
      done={view === "done" ? <MailQuotesSent content={content.sent} /> : undefined}
      intro={
        view === "intro" && notifying
          ? {
              node: <MailQuotesSent content={content.sent} copy={notify.whatsapp} />,
              dismissLabel: notify.dismissLabel,
              nextLabel: notify.sendToMailLabel,
              onNext: toMail,
            }
          : undefined
      }
    />
  ) : null;

  return {
    requestMail: quoteUuid && content ? () => void requestMail() : undefined,
    requestNotify: quoteUuid && content && notify ? requestNotify : undefined,
    sending,
    modal,
  };
}
