"use client";

import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import type { CompanyPopupContent, CompanySearchContent } from "@netra/types/productPage";
import { useCompanySearch, type CompanyRecord } from "@netra/lib/live/useCompanySearch";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { IconButton } from "@netra/components/ui/IconButton";
import { Chevron } from "@netra/components/icons/Chevron";
import { InteractiveInput } from "@netra/components/ui/InteractiveInput";
import { IkkatMark } from "@netra/components/ui/IkkatMark";
import { Button } from "@netra/components/ui/Button";
import { EASE_OUT } from "@netra/lib/motion";
import { CompanyField, companyReady } from "../CompanyField";
import styles from "./CompanyPopup.module.css";

import type { OwnCompany } from "@netra/lib/live/own-companies";

export type { OwnCompany };

/** What the popup hands on: one of theirs (by id), or a legal name (picked from MCA, or typed). */
export type CompanyChoice =
  | { kind: "own"; company: OwnCompany }
  | { kind: "new"; name: string; record?: CompanyRecord };

export interface CompanyPopupProps {
  open: boolean;
  content: CompanyPopupContent;
  search: CompanySearchContent;
  /** The returning customer's companies, last used first; empty for a new customer. */
  companies: OwnCompany[];
  /** The contact details are still being saved: Continue waits. */
  saving: boolean;
  /** The company is being saved. */
  busy: boolean;
  /** The email, when no questions follow and this is the last form. `ready`: it can be saved. */
  email?: { field: (onSubmit: () => void) => ReactNode; ready: boolean };
  /** ‹: back to the hero (there's no ×, Esc or scrim close). */
  onBack: () => void;
  onContinue: (choice: CompanyChoice) => void;
}

/**
 * The lead flow's company popup (Figma 2074:26812), after the hero's name and number.
 * A returning customer picks one of their companies or adds a new one (an empty field
 * with the MCA type-ahead, routed as a new customer's); a new customer types or picks
 * the legal name. For a product with no questions it asks the email too.
 */
export function CompanyPopup({ open, content, search, companies, saving, busy, email, onBack, onContinue }: CompanyPopupProps) {
  const reduced = useReducedMotion();
  const [picked, setPicked] = useState("");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [record, setRecord] = useState<CompanyRecord>();
  const [nameError, setNameError] = useState(false);
  // Once a registry entry is picked, stop searching until the name is edited.
  const { records, searching } = useCompanySearch(record ? "" : name);
  // A returning customer starts on their last-used company, as the classic business name step
  // does (they can pick another, or add a new one). Again whenever their list arrives or changes.
  const lastUsed = companies[0]?.companyName ?? "";
  const listKey = companies.map((c) => c.id).join(",");
  useEffect(() => {
    setPicked(lastUsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- per list, not per render
  }, [listKey]);

  const returning = companies.length > 0 && !adding;
  const own = companies.find((c) => c.companyName === picked);
  const ready = returning ? !!own : !!record || companyReady(name, accepted);
  // A returning customer keeps their title while adding a company.
  const title = companies.length ? content.returning.title : content.newCustomer.title;

  const next = () => {
    if (saving || busy) return;
    if (!ready) {
      if (!returning) setNameError(true);
      return;
    }
    if (email && !email.ready) return;
    if (returning && own) onContinue({ kind: "own", company: own });
    else onContinue({ kind: "new", name: record?.legalName ?? name.trim(), record });
  };
  // Adding a company goes back to their list first; otherwise back to the hero.
  const back = () => (adding ? setAdding(false) : onBack());

  return (
    // No ×, Esc or scrim click before the quotes page: ‹ goes back instead.
    <SideDrawer open={open} onClose={() => {}} title={title} closeLabel={content.closeLabel} width={474} placement="center" bare className={styles.panel}>
      <div className={styles.modal}>
        <header className={styles.head}>
          <div className={styles.lead}>
            <IconButton label={content.backLabel} onClick={back}>
              <Chevron dir="left" />
            </IconButton>
            <h2 className={styles.title}>{title}</h2>
          </div>
        </header>

        {/* The email follows the company as the onboarding's fields do: their help rows space them. */}
        <div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={returning ? "returning" : "new"}
              className={styles.body}
              initial={reduced ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: EASE_OUT }}
            >
              {returning ? (
                <InteractiveInput
                  size="lg"
                  label={content.returning.companyLabel}
                  mandatory
                  showHelp
                  control="select"
                  // Their companies, then a new one.
                  options={[...companies.map((c) => c.companyName), content.returning.addLabel]}
                  placeholder={content.returning.companyPlaceholder}
                  value={picked}
                  onChange={(v) => {
                    if (v === content.returning.addLabel) {
                      // We can't know which company they'll add: an empty field, nothing carried over.
                      setAdding(true);
                      setPicked("");
                      setName("");
                      setAccepted(false);
                      setRecord(undefined);
                    } else setPicked(v);
                  }}
                  status={own ? "success" : "empty"}
                  clearable
                  infoTooltip={content.returning.companyTooltip}
                />
              ) : (
                <CompanyField
                  label={content.newCustomer.companyLabel}
                  placeholder={content.newCustomer.companyPlaceholder}
                  tooltip={content.newCustomer.companyTooltip}
                  content={search}
                  value={name}
                  records={records}
                  searching={searching}
                  accepted={accepted}
                  onChange={(v, a, r) => {
                    setName(v);
                    setAccepted(a);
                    setRecord(r);
                    setNameError(false);
                  }}
                  onSubmit={next}
                  error={nameError ? content.newCustomer.emptyError : undefined}
                  reserveHelp
                />
              )}
            </motion.div>
          </AnimatePresence>
          {email?.field(next)}
        </div>

        {/* Divider, bead, divider (as the onboarding's footer), then Continue. */}
        <div className={styles.foot}>
          <div className={styles.sep} aria-hidden>
            <span className={styles.sepLine} />
            <IkkatMark pattern={3} width={12} className={styles.sepMark} />
            <span className={styles.sepLine} />
          </div>
          <Button arrow block className={styles.cta} disabled={!ready || saving || busy || (!!email && !email.ready)} aria-busy={saving || busy || undefined} onClick={next}>
            {content.continueLabel}
          </Button>
        </div>
      </div>
    </SideDrawer>
  );
}
