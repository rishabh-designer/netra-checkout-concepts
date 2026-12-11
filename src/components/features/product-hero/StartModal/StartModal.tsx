"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { LeadFormContent, ReturningCompany, ReturningCustomer } from "@/types/productPage";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { IconButton } from "@/components/ui/IconButton";
import { Chevron } from "@/components/icons/Chevron";
import { InteractiveInput } from "@/components/ui/InteractiveInput";
import { IkkatMark } from "@/components/ui/IkkatMark";
import { Button } from "@/components/ui/Button";
import { EASE_OUT } from "@/lib/motion";
import { formatPhone } from "@/lib/utils";
import { CompanyField, companyReady } from "../CompanyField";
import { EntityList } from "../EntityList";
import styles from "./StartModal.module.css";

/** What the start modal hands on: the company, and for an existing
 *  customer, which of theirs and its confirmed entity. */
export type StartChoice =
  | { kind: "new"; companyName: string }
  | { kind: "returning"; company: ReturningCompany; legalName: string };

export interface StartModalProps {
  open: boolean;
  onClose: () => void;
  content: LeadFormContent;
  customer: ReturningCustomer;
  /** The number from the hero, digits only (shared with it). */
  phone: string;
  onPhoneChange: (digits: string) => void;
  /** Continue's tooltip while the number is short. */
  phoneMessage: string;
  onContinue: (choice: StartChoice) => void;
  /** The lead flow: the hero already took the number, so the popup asks
   *  only for the company (Figma 2074:26812). Default true. */
  askPhone?: boolean;
}

const digits = (v: string) => formatPhone(v).replace(/\s/g, "");

/**
 * StartModal — what Get My Quote opens, before the onboarding. The number
 * again (it can be corrected here), which tells an existing customer from a
 * new one: "Welcome Back" (Figma 894:20648) lists their companies, then
 * Confirm Company (895:21298) has them pick its registered entity by CIN;
 * "Continue" (894:20939) takes a new customer's legal name, with the MCA
 * type-ahead; an existing customer can also add a new company this way.
 * The lead flow (askPhone false) asks only for the company: the hero took
 * the number. There is no ×: ‹ steps back (to the hero from the first step).
 * Usage: <StartModal open={o} onClose={c} content={leadForm} customer={qm.returningCustomer} phone={p} onPhoneChange={setP} phoneMessage={msg} onContinue={go} />
 */
export function StartModal({ open, onClose, content, customer, phone, onPhoneChange, phoneMessage, onContinue, askPhone = true }: StartModalProps) {
  const reduced = useReducedMotion();
  const copy = content.start;
  const [confirming, setConfirming] = useState(false);
  const [name, setName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [picked, setPicked] = useState("");
  const [entity, setEntity] = useState(-1);
  // An existing customer adding a company: the field takes a new legal name
  // (with the MCA search), which routes as a new customer's does.
  const [adding, setAdding] = useState(false);
  // Each opening starts on the first step (set during render, as it opens).
  const [wasOpen, setWasOpen] = useState(open);
  if (open !== wasOpen) {
    setWasOpen(open);
    // (A company being added stays: ‹ from the onboarding comes back to it.)
    if (open) setConfirming(false);
  }

  const phoneOk = phone.length === 10;
  const returning = phone === customer.phone;
  // Demo: a case's own number puts its company first in the company field's
  // info-icon cycle.
  const demoCompany = content.demoPhones?.find((d) => d.phone === phone)?.company;
  const demoNames = demoCompany && content.demoNames?.includes(demoCompany)
    ? [demoCompany, ...content.demoNames.filter((n) => n !== demoCompany)]
    : content.demoNames;
  const company = customer.companies.find((c) => c.name === picked);
  const step = !returning || adding ? "new" : confirming && company ? "confirm" : "returning";
  const ready = step === "new" ? phoneOk && companyReady(name, accepted) : step === "returning" ? !!company : entity >= 0;
  const title = step === "new" && !adding ? copy.newCustomer.title : step === "confirm" ? copy.returning.confirm.title : copy.returning.title;

  const next = () => {
    if (!ready) return;
    if (step === "new") onContinue({ kind: "new", companyName: name.trim() });
    else if (step === "returning") setConfirming(true);
    else if (company) onContinue({ kind: "returning", company, legalName: company.entities[entity].legalName });
  };
  const back = () => (step === "confirm" ? setConfirming(false) : adding ? setAdding(false) : onClose());

  return (
    // No ×, Esc or scrim click before the quotes page: ‹ goes back instead.
    <SideDrawer open={open} onClose={() => {}} title={title} closeLabel={copy.closeLabel} width={474} placement="center" bare className={styles.panel}>
      <div className={styles.modal}>
        <header className={styles.head}>
          <div className={styles.lead}>
            <IconButton label={copy.backLabel} onClick={back}>
              <Chevron dir="left" />
            </IconButton>
            <h2 className={styles.title}>{title}</h2>
          </div>
        </header>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={step}
            className={styles.body}
            initial={reduced ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
          >
            {step === "confirm" && company ? (
              <>
                <p className={styles.intro}>{copy.returning.confirm.intro}</p>
                <EntityList entities={company.entities} idLabel={copy.returning.confirm.idLabel} label={title} selected={entity} onSelect={setEntity} />
              </>
            ) : (
              <>
                {askPhone && (
                  <InteractiveInput
                    size="lg"
                    label={copy.phoneLabel}
                    mandatory
                    showHelp
                    prefix={content.inputPrefix}
                    name="phone"
                    inputMode="tel"
                    value={formatPhone(phone)}
                    onChange={(v) => onPhoneChange(digits(v))}
                    status={phoneOk ? "success" : "empty"}
                    clearable
                    infoTooltip={copy.phoneTooltip}
                    onSubmit={next}
                  />
                )}
                {step === "returning" ? (
                  <InteractiveInput
                    size="lg"
                    label={copy.returning.companyLabel}
                    mandatory
                    showHelp
                    control="select"
                    // Their companies, then a new one.
                    options={[...customer.companies.map((c) => c.name), copy.returning.addLabel]}
                    placeholder={copy.returning.companyPlaceholder}
                    value={picked}
                    onChange={(v) => {
                      if (v === copy.returning.addLabel) {
                        // We can't know which company they'll add: an empty
                        // field to search or type it, nothing carried over.
                        setAdding(true);
                        setPicked("");
                        setName("");
                        setAccepted(false);
                      } else setPicked(v);
                      setEntity(-1);
                    }}
                    status={company ? "success" : "empty"}
                    clearable
                    infoTooltip={copy.returning.companyTooltip}
                  />
                ) : (
                  <CompanyField
                    label={copy.newCustomer.companyLabel}
                    placeholder={copy.newCustomer.companyPlaceholder}
                    tooltip={copy.newCustomer.companyTooltip}
                    content={content.companySearch}
                    value={name}
                    accepted={accepted}
                    onChange={(v, a) => {
                      setName(v);
                      setAccepted(a);
                    }}
                    onSubmit={next}
                    demoNames={demoNames}
                    reserveHelp
                  />
                )}
              </>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Divider, bead, divider (as the onboarding's footer), then Continue. */}
        <div className={styles.foot}>
          <div className={styles.sep} aria-hidden>
            <span className={styles.sepLine} />
            <IkkatMark pattern={3} width={12} className={styles.sepMark} />
            <span className={styles.sepLine} />
          </div>
          <Button arrow block className={styles.cta} disabled={!ready} blockedTip={step !== "confirm" && !phoneOk ? phoneMessage : undefined} onClick={next}>
            {copy.continueLabel}
          </Button>
        </div>
      </div>
    </SideDrawer>
  );
}
