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
import { OTP_COPY } from "./copy";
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
  /** Seconds until a new code can be sent, when known: shown as a countdown. */
  resendIn?: number;
  resendOtp: () => void;
  loading: boolean;
}

export interface PhoneOtpModalProps {
  open: boolean;
  onClose: () => void;
  /** Off: no ×, Esc or scrim close (‹ goes back instead), as before the quotes show. */
  dismissible?: boolean;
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

/** "Resend OTP in 5 minutes", then the last minute in seconds. */
function resendWait(seconds: number): string {
  if (seconds > 60) return OTP_COPY.resendInMinutes.replace("{minutes}", String(Math.ceil(seconds / 60)));
  return seconds === 1 ? OTP_COPY.resendInOne : OTP_COPY.resendIn.replace("{seconds}", String(seconds));
}

/** Phone + OTP popup (Figma 2075:32855, then 2076:35695); renders whichever flow it is given. */
export function PhoneOtpModal({ open, onClose, dismissible = true, content, flow, mode = "phone", done, intro }: PhoneOtpModalProps) {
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

  const errorHelp = { helpText: error || undefined, helpTone: "error" as const, showHelp: !!error };
  const head = (
    <header className={styles.head}>
      {!still && (
        <IconButton label={content.backLabel} onClick={otpStep ? flow.editNumber : onClose}>
          <Chevron dir="left" />
        </IconButton>
      )}
      <h2 className={styles.title}>{content.title}</h2>
      {dismissible && <CloseButton className={styles.close} label={content.closeLabel} onClick={onClose} />}
    </header>
  );

  return (
    <SideDrawer open={open} onClose={dismissible ? onClose : () => {}} title={content.title} closeLabel={content.closeLabel} width={456} placement="center" bare className={styles.panel}>
      <div className={styles.modal}>
        {still ? (
          <>
            <motion.div
              key={done ? "done" : "intro"}
              className={styles.main}
              data-done={done ? "" : undefined}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              {head}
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
            <div className={styles.main}>
              {head}
              <AnimatePresence mode="wait" initial={false}>
                <motion.div
                  key={flow.step}
                  className={styles.step}
                  initial={reduced ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_OUT }}
                >
                  {otpStep ? (
                    <div className={styles.code}>
                      <InteractiveInput
                        size="lg"
                        label={content.otpLabel}
                        mandatory
                        placeholder={OTP_COPY.placeholder}
                        name="otp"
                        inputMode="numeric"
                        // Lets iOS/Android suggest the texted code above the keyboard.
                        autoComplete="one-time-code"
                        maxLength={6}
                        value={flow.otp}
                        onChange={flow.setOtp}
                        status={error ? "error" : ready ? "success" : "empty"}
                        {...errorHelp}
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
                      {...errorHelp}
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
                      {...errorHelp}
                      clearable={!flow.phoneLocked}
                      infoTooltip={content.phoneTooltip}
                      autoFocusDesktop={!flow.phoneLocked}
                      onSubmit={submit}
                    />
                  )}
                  {/* Read out when it appears; the field's help row shows it. */}
                  {error && (
                    <p className={styles.srOnly} role="alert">
                      {error}
                    </p>
                  )}
                  {otpStep && (flow.canResend || !!flow.resendIn) && (
                    <div className={styles.resend}>
                      {flow.canResend ? (
                        <button type="button" className={styles.resendLink} onClick={flow.resendOtp}>
                          {content.resendLabel}
                        </button>
                      ) : (
                        <span>{resendWait(flow.resendIn ?? 0)}</span>
                      )}
                    </div>
                  )}
                  <p className={styles.note}>{content.note}</p>
                </motion.div>
              </AnimatePresence>
            </div>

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
