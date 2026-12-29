"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { LoginContent } from "@netra/types/productPage";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { CloseButton, IconButton } from "@netra/components/ui/IconButton";
import { Chevron } from "@netra/components/icons/Chevron";
import { InteractiveInput } from "@netra/components/ui/InteractiveInput";
import { Button } from "@netra/components/ui/Button";
import { EASE_OUT } from "@netra/lib/motion";
import { formatPhone } from "@netra/lib/utils";
import styles from "./PhoneOtpModal.module.css";

/** State and actions from a phone + OTP flow hook (login, quote verification). */
export interface PhoneOtpFlow {
  step: "phone" | "otp";
  /** Digits only. */
  phone: string;
  setPhone: (digits: string) => void;
  /** Already verified on the account: shown read-only. */
  phoneLocked?: boolean;
  phoneReady: boolean;
  phoneError?: string;
  sendOtp: () => void;
  otp: string;
  setOtp: (code: string) => void;
  otpError?: string;
  verifyOtp: () => void;
  editNumber: () => void;
  canResend: boolean;
  resendOtp: () => void;
  loading: boolean;
}

export interface PhoneOtpModalProps {
  open: boolean;
  onClose: () => void;
  /** `emailPlaceholder` is used in email mode. */
  content: LoginContent & { emailPlaceholder?: string };
  flow: PhoneOtpFlow;
  /** "email": the field takes an email address instead of a phone number (Mail Quotes). */
  mode?: "phone" | "email";
  /** Set once there's nothing left to check: shown in place of the form, with no footer (Mail Quotes' "sent"). */
  done?: ReactNode;
  /** Shown first, with two buttons: dismiss (closes) and next (Notify Me's "sent to WhatsApp", then Send to Mail). */
  intro?: { node: ReactNode; dismissLabel: string; nextLabel: string; onNext: () => void };
}

/** Phone + OTP popup (a bottom sheet on phones); renders whichever flow it is given. */
export function PhoneOtpModal({ open, onClose, content, flow, mode = "phone", done, intro }: PhoneOtpModalProps) {
  const reduced = useReducedMotion();
  const email = mode === "email";
  // Intro and "sent": the title and × only, then the node.
  const still = done ?? intro?.node;
  const otpStep = flow.step === "otp";

  const ready = otpStep ? flow.otp.length === 6 : flow.phoneReady;
  const submit = () => {
    if (!ready || flow.loading) return;
    if (otpStep) flow.verifyOtp();
    else flow.sendOtp();
  };
  const error = (otpStep ? flow.otpError : flow.phoneError) || "";

  return (
    <SideDrawer open={open} onClose={onClose} title={content.title} closeLabel={content.closeLabel} width={474} placement="center" sheetOnMobile bare className={styles.panel}>
      <div className={styles.modal}>
        <header className={styles.head}>
          <div className={styles.lead}>
            {!still && (
              <IconButton label={content.backLabel} onClick={otpStep ? flow.editNumber : onClose}>
                <Chevron dir="left" />
              </IconButton>
            )}
            <h2 className={styles.title}>{content.title}</h2>
          </div>
          <CloseButton label={content.closeLabel} onClick={onClose} />
        </header>

        {still ? (
          <>
            <motion.div
              key={done ? "done" : "intro"}
              className={styles.still}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              {still}
            </motion.div>
            {!done && intro && (
              <div className={`${styles.foot} ${styles.pair}`}>
                <Button tone="outline" block className={styles.cta} onClick={onClose}>
                  {intro.dismissLabel}
                </Button>
                <Button block className={styles.cta} onClick={intro.onNext}>
                  {intro.nextLabel}
                </Button>
              </div>
            )}
          </>
        ) : (
        <>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={flow.step}
            className={styles.body}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
          >
            {otpStep ? (
              <div className={styles.otp}>
                <InteractiveInput
                  size="lg"
                  label={content.otpLabel}
                  mandatory
                  name="otp"
                  inputMode="numeric"
                  // Lets iOS/Android suggest the texted code above the keyboard.
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={flow.otp}
                  onChange={flow.setOtp}
                  status={error ? "error" : ready ? "success" : "empty"}
                  clearable
                  infoTooltip={content.otpTooltip}
                  autoFocusDesktop
                  onSubmit={submit}
                />
              </div>
            ) : email ? (
              <InteractiveInput
                size="lg"
                label={content.phoneLabel}
                mandatory
                name="email"
                inputMode="email"
                autoComplete="email"
                placeholder={content.emailPlaceholder}
                value={flow.phone}
                onChange={(v) => flow.setPhone(v.trim())}
                status={error ? "error" : ready ? "userFilled" : "empty"}
                clearable
                infoTooltip={content.phoneTooltip}
                autoFocusDesktop
                onSubmit={submit}
              />
            ) : (
              <InteractiveInput
                size="lg"
                label={content.phoneLabel}
                mandatory
                prefix={content.prefix}
                name="phone"
                inputMode="tel"
                value={formatPhone(flow.phone)}
                // formatPhone drops a pasted +91 / 0 before the digits are kept.
                onChange={(v) => flow.setPhone(formatPhone(v).replace(/\s/g, ""))}
                locked={flow.phoneLocked}
                status={error ? "error" : ready ? "userFilled" : "empty"}
                clearable={!flow.phoneLocked}
                infoTooltip={content.phoneTooltip}
                autoFocusDesktop={!flow.phoneLocked}
                onSubmit={submit}
              />
            )}
            <p className={styles.note} data-tone={error ? "error" : undefined} role={error ? "alert" : undefined}>
              {error || content.note}
            </p>
            {/* No countdown; Resend appears once it's allowed. */}
            {otpStep && flow.canResend && (
              <p className={styles.resend}>
                <button type="button" className={styles.resendBtn} onClick={flow.resendOtp}>
                  {content.resendLabel}
                </button>
              </p>
            )}
          </motion.div>
        </AnimatePresence>

        <div className={styles.foot}>
          <Button
            block
            className={styles.cta}
            disabled={!ready || flow.loading}
            aria-busy={flow.loading || undefined}
            blockedTip={ready ? undefined : otpStep ? content.otpBlocked : content.phoneBlocked}
            onClick={submit}
          >
            {otpStep ? content.verifyLabel : content.sendLabel}
          </Button>
        </div>
        </>
        )}
      </div>
    </SideDrawer>
  );
}
