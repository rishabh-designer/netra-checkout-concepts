"use client";

import { useState } from "react";
import type { RiskReportContent } from "@/types/riskReport";
import type { MailQuotesContent } from "@/types/quotesPage";
import { isExistingCustomer, useQuoteFlow } from "@/lib/quote-flow";
import { isEmailVerified, markEmailVerified } from "@/lib/verified-emails";
import { PhoneVerify } from "@/components/features/quotes/PhoneVerify";
import { MailQuotesSent } from "@/components/features/quotes/MailQuotesSent";
import { DownloadIcon } from "@/components/icons/DownloadIcon";
import { InboxIcon } from "@/components/icons/InboxIcon";
import { WhatsAppIcon } from "@/components/icons/WhatsAppIcon";
import styles from "./ReportActions.module.css";

export interface ReportActionsProps {
  content: RiskReportContent["actions"];
  mailQuotes: MailQuotesContent;
  /** The popups' title. */
  title: string;
  /** The customer's name, for the email check's greeting. */
  name: string;
}

/**
 * ReportActions — the report viewer's floating dock, bottom right: Download
 * (the browser's Save as PDF), Send to Inbox (the email check once a
 * session, as Mail Quotes, then "sent") and Send to WhatsApp, the primary
 * (the number is already verified: straight to "sent to your WhatsApp").
 * Usage: <ReportActions content={report.actions} mailQuotes={m} title="…" name="Amit" />
 */
export function ReportActions({ content, mailQuotes, title, name }: ReportActionsProps) {
  const { result, setResult } = useQuoteFlow();
  const [send, setSend] = useState<"inbox" | "phone" | null>(null);
  const [emailKnown, setEmailKnown] = useState(false);
  const email = result?.values["email"];
  const popup = { ...mailQuotes, title, body: content.emailBody };

  const openInbox = () => {
    setEmailKnown(isExistingCustomer(result?.caseId) || !!result?.emailVerified || isEmailVerified(email));
    setSend("inbox");
  };

  return (
    <>
      <nav className={styles.dock} aria-label={content.label}>
        <button type="button" className={styles.action} onClick={() => window.print()}>
          <DownloadIcon size={14} />
          {content.download}
        </button>
        <button type="button" className={styles.action} onClick={openInbox}>
          <InboxIcon size={14} />
          {content.inbox}
        </button>
        <button type="button" className={styles.action} data-primary onClick={() => setSend("phone")}>
          <WhatsAppIcon size={14} />
          {content.phone}
        </button>
      </nav>

      <PhoneVerify
        open={send === "inbox"}
        content={popup}
        name={name}
        phone={email ?? ""}
        onClose={() => setSend(null)}
        done={<MailQuotesSent content={mailQuotes.sent} copy={content.sentEmail} />}
        skipToDone={emailKnown}
        onVerified={(verified) => {
          markEmailVerified(verified);
          if (result) setResult({ ...result, values: { ...result.values, email: verified }, emailVerified: true });
        }}
      />
      {/* The number passed its OTP before the quotes: nothing to check. */}
      <PhoneVerify
        open={send === "phone"}
        content={popup}
        name={name}
        phone={email ?? ""}
        onClose={() => setSend(null)}
        done={<MailQuotesSent content={mailQuotes.sent} copy={content.sentPhone} />}
        skipToDone
        onVerified={() => {}}
      />
    </>
  );
}
