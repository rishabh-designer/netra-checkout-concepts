"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MailQuotesContent, PhoneVerifyContent } from "@/types/quotesPage";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { CloseButton, IconButton } from "@/components/ui/IconButton";
import { Chevron } from "@/components/icons/Chevron";
import { InteractiveInput } from "@/components/ui/InteractiveInput";
import { Button } from "@/components/ui/Button";
import { EASE_OUT } from "@/lib/motion";
import { formatPhone, withFirstName } from "@/lib/utils";
import styles from "./PhoneVerify.module.css";

export interface PhoneVerifyProps {
  open: boolean;
  /** Phone copy checks a number (+91, 10 digits); Mail Quotes copy checks
   *  an email address. */
  content: PhoneVerifyContent | MailQuotesContent;
  /** The customer's first name, for the greeting. */
  name: string;
  /** The number (digits only) or email address to start from. */
  phone: string;
  /** The code matched: hands on the number or address (corrected here, if
   *  it was). */
  onVerified: (phone: string) => void;
  /** ‹ on the first step: back to the onboarding, to check the details,
   *  with the number as it stands (a correction is kept). None: no ‹ there. */
  onBack?: (phone: string) => void;
  /** × and Esc close it (once the quotes are showing). None: it can't be
   *  dismissed. */
  onClose?: () => void;
  /** After the code matches, shown in place of the form (Mail Quotes'
   *  "sent"). None: the code hands straight back. */
  done?: ReactNode;
  /** Opens straight on `done`: nothing to check (an existing customer, or
   *  an email already verified). No ‹ there. */
  skipToDone?: boolean;
  /** Opens on this first, with two buttons: dismiss (closes) and next (on
   *  to the check, or straight to `done` when `skipToDone`). Case B's Notify
   *  Me: "sent to your WhatsApp", then Send to Mail. */
  intro?: { node: ReactNode; dismissLabel: string; nextLabel: string };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const digits = (v: string, max: number) => v.replace(/\D/g, "").slice(0, max);
/** As the hero takes it: a pasted "+91 98765 43210" (or a leading 0) keeps
 *  the 10-digit number. */
const phoneDigits = (v: string) => formatPhone(v).replace(/\s/g, "");

/**
 * PhoneVerify — the lead flow's phone check, over the quotes skeleton
 * (Figma 2075:32855, then 2076:35695). The number, which can be corrected
 * here, then Send OTP; the 6-digit code, with a resend countdown, then
 * Verify OTP. It can't be dismissed: ‹ goes back a step, and from the number
 * back to the onboarding. Demo: the code field's info icon fills the code.
 * Usage: <PhoneVerify open={o} content={c} name="Amit" phone="9008600661" onVerified={done} onBack={back} />
 */
export function PhoneVerify({ open, content, name, phone: given, onVerified, onBack, onClose, done, skipToDone = false, intro }: PhoneVerifyProps) {
  const email = "emailLabel" in content;
  const contact = email
    ? { label: content.emailLabel, tooltip: content.emailTooltip, error: content.emailError }
    : { label: content.phoneLabel, tooltip: content.phoneTooltip, error: content.phoneError };
  const reduced = useReducedMotion();
  const [step, setStep] = useState<"intro" | "phone" | "otp" | "done">("phone");
  const [phone, setPhone] = useState(given);
  const [phoneError, setPhoneError] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState(false);
  const [wait, setWait] = useState(0);
  // Each opening starts on the number, as the flow left it (set during
  // render, as it opens).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setStep(intro ? "intro" : skipToDone && done ? "done" : "phone");
      setPhone(given);
      setPhoneError(false);
      setCode("");
      setCodeError(false);
    }
  }

  // The resend countdown, a second at a time.
  useEffect(() => {
    if (!open || step !== "otp" || wait <= 0) return;
    const id = window.setTimeout(() => setWait((s) => s - 1), 1000);
    return () => window.clearTimeout(id);
  }, [open, step, wait]);

  const phoneOk = email ? EMAIL.test(phone.trim()) : phone.length === 10;
  const codeOk = code.length === 6;
  const send = () => {
    if (!phoneOk) return setPhoneError(true);
    setCode("");
    setCodeError(false);
    setWait(content.resendAfterSeconds);
    setStep("otp");
  };
  const verify = () => {
    if (!codeOk) return;
    if (code !== content.demoCode) return setCodeError(true);
    onVerified(email ? phone.trim() : phone);
    if (done) setStep("done");
  };
  // ‹ from the code or from "sent": back to the number (or address); from
  // the number, back to the intro or out (onBack). Skipped steps aren't
  // gone back to.
  const back = () => {
    if (step === "otp" || (step === "done" && !skipToDone)) return setStep("phone");
    if (intro) return setStep("intro");
    onBack?.(phone);
  };
  const hasBack = step === "intro" ? false : step === "phone" ? !!intro || !!onBack : step === "otp" || !skipToDone || !!intro;
  const head = (
    <header className={styles.head}>
      {hasBack && (
        <IconButton label={content.backLabel} onClick={back}>
          <Chevron dir="left" />
        </IconButton>
      )}
      {/* Demo shortcut: on the code step, clicking the title fills the
          prototype's code (like the info icon). */}
      <h2
        className={styles.title}
        onClick={
          step === "otp"
            ? () => {
                setCode(content.demoCode);
                setCodeError(false);
              }
            : undefined
        }
      >
        {content.title}
      </h2>
      {onClose && "closeLabel" in content && <CloseButton className={styles.close} label={content.closeLabel} onClick={onClose} />}
    </header>
  );
  const body = <p className={styles.body}>{withFirstName(content.body, name)}</p>;

  return (
    // Over the skeleton (phone): no ×, no scrim close, the quotes wait on
    // the number. Over the quotes (Mail Quotes): ×, Esc and the scrim close.
    <SideDrawer open={open} onClose={onClose ?? (() => {})} title={content.title} closeLabel={content.backLabel} width={456} placement="center" bare className={styles.panel}>
      <div className={styles.modal}>
        {step === "intro" && intro ? (
          <>
            <motion.div
              className={styles.main}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              {head}
              {intro.node}
            </motion.div>
            {/* Figma 2111:28339: Close and Send to Mail, side by side. */}
            <div className={`${styles.foot} ${styles.pair}`}>
              <Button tone="outline" block className={styles.cta} onClick={onClose}>
                {intro.dismissLabel}
              </Button>
              <Button block className={styles.cta} onClick={() => setStep(skipToDone && done ? "done" : "phone")}>
                {intro.nextLabel}
              </Button>
            </div>
          </>
        ) : step === "done" ? (
          <motion.div
            className={styles.main}
            data-done
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: EASE_OUT }}
          >
            {/* Figma 2109:25098: ‹, the title and × over "sent" too. */}
            {head}
            {done}
          </motion.div>
        ) : (
        <>
        <div className={styles.main}>
          {head}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={step}
              className={styles.step}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
            >
              {step === "phone" ? (
                <>
                  <InteractiveInput
                    size="lg"
                    label={contact.label}
                    mandatory
                    {...(email
                      ? { name: "email", type: "email", inputMode: "email" as const, placeholder: content.emailPlaceholder, value: phone }
                      : { name: "phone", prefix: "+91", inputMode: "tel" as const, value: formatPhone(phone) })}
                    onChange={(v) => {
                      setPhone(email ? v : phoneDigits(v));
                      setPhoneError(false);
                    }}
                    status={phoneError ? "error" : phoneOk ? "userFilled" : "empty"}
                    helpText={phoneError ? contact.error : undefined}
                    helpTone="error"
                    showHelp={phoneError}
                    clearable
                    infoTooltip={contact.tooltip}
                    onSubmit={send}
                  />
                  {body}
                </>
              ) : (
                <>
                  <div className={styles.code}>
                    <InteractiveInput
                      size="lg"
                      label={content.otpLabel}
                      mandatory
                      placeholder={content.otpPlaceholder}
                      name="one-time-code"
                      inputMode="numeric"
                      maxLength={6}
                      value={code}
                      onChange={(v) => {
                        setCode(digits(v, 6));
                        setCodeError(false);
                      }}
                      status={codeError ? "error" : codeOk ? "success" : "empty"}
                      helpText={codeError ? content.otpError : undefined}
                      helpTone="error"
                      showHelp={codeError}
                      clearable
                      infoTooltip={content.otpTooltip}
                      // Demo shortcut: the info icon fills the prototype's code.
                      onInfoClick={() => {
                        setCode(content.demoCode);
                        setCodeError(false);
                      }}
                      onSubmit={verify}
                      autoFocusDesktop
                    />
                  </div>
                  <div className={styles.resend}>
                    {wait > 0 ? (
                      <span>{(wait === 1 ? content.resendInOne : content.resendIn).replace("{seconds}", String(wait))}</span>
                    ) : (
                      <button type="button" className={styles.resendLink} onClick={send}>
                        {content.resendLabel}
                      </button>
                    )}
                  </div>
                  {body}
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className={styles.foot}>
          <Button block className={styles.cta} disabled={step === "phone" ? !phoneOk : !codeOk} onClick={step === "phone" ? send : verify}>
            {step === "phone" ? content.sendLabel : content.verifyLabel}
          </Button>
        </div>
        </>
        )}
      </div>
    </SideDrawer>
  );
}
