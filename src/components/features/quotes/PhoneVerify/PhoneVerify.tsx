"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { PhoneVerifyContent } from "@/types/quotesPage";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { IconButton } from "@/components/ui/IconButton";
import { Chevron } from "@/components/icons/Chevron";
import { InteractiveInput } from "@/components/ui/InteractiveInput";
import { Button } from "@/components/ui/Button";
import { EASE_OUT } from "@/lib/motion";
import { formatPhone } from "@/lib/utils";
import styles from "./PhoneVerify.module.css";

export interface PhoneVerifyProps {
  open: boolean;
  content: PhoneVerifyContent;
  /** The customer's first name, for the greeting. */
  name: string;
  /** The number from the hero, digits only. */
  phone: string;
  /** The code matched: hands on the number (corrected here, if it was). */
  onVerified: (phone: string) => void;
  /** ‹ on the first step: back to the onboarding, to check the details,
   *  with the number as it stands (a correction is kept). */
  onBack: (phone: string) => void;
}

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
export function PhoneVerify({ open, content, name, phone: given, onVerified, onBack }: PhoneVerifyProps) {
  const reduced = useReducedMotion();
  const [step, setStep] = useState<"phone" | "otp">("phone");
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
      setStep("phone");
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

  const phoneOk = phone.length === 10;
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
    onVerified(phone);
  };
  const back = () => (step === "otp" ? setStep("phone") : onBack(phone));
  const body = <p className={styles.body}>{content.body.replace("{name}", name)}</p>;

  return (
    // No × and no scrim close: the quotes wait on the number.
    <SideDrawer open={open} onClose={() => {}} title={content.title} closeLabel={content.backLabel} width={456} placement="center" bare className={styles.panel}>
      <div className={styles.modal}>
        <div className={styles.main}>
          <header className={styles.head}>
            <IconButton label={content.backLabel} onClick={back}>
              <Chevron dir="left" />
            </IconButton>
            <h2 className={styles.title}>{content.title}</h2>
          </header>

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
                    label={content.phoneLabel}
                    mandatory
                    prefix="+91"
                    name="phone"
                    inputMode="tel"
                    value={formatPhone(phone)}
                    onChange={(v) => {
                      setPhone(phoneDigits(v));
                      setPhoneError(false);
                    }}
                    status={phoneError ? "error" : phoneOk ? "userFilled" : "empty"}
                    helpText={phoneError ? content.phoneError : undefined}
                    helpTone="error"
                    showHelp={phoneError}
                    clearable
                    infoTooltip={content.phoneTooltip}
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
      </div>
    </SideDrawer>
  );
}
