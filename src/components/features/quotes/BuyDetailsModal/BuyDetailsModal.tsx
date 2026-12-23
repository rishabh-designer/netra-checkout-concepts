"use client";

import { useEffect, useState } from "react";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { SegmentedField } from "@/components/ui/SegmentedField";
import { Button } from "@/components/ui/Button";
import { InteractiveInput } from "@/components/ui/InteractiveInput";
import type { BuyDetailsContent } from "@/types/quotesPage";
import type { WcBuyAnswers } from "@/lib/wc-checkout";
import styles from "./BuyDetailsModal.module.css";

export interface BuyDetailsModalProps {
  open: boolean;
  content: BuyDetailsContent;
  onClose: () => void;
  onContinue: (answers: WcBuyAnswers) => void;
}

/**
 * BuyDetailsModal — Workmen's Compensation's "Just a Few More Details" popup
 * between a quote's buy button and checkout: Are You a Sole Proprietor?
 * (Yes / No, none picked), and for a Yes, Do You Have a GST Registration
 * Certificate? Continue waits for the answers; they pick the checkout path.
 * A 480 drawer from the right.
 * Usage: <BuyDetailsModal open={o} content={feed.buyDetails} onClose={c} onContinue={go} />
 */
export function BuyDetailsModal({ open, content, onClose, onContinue }: BuyDetailsModalProps) {
  const [sole, setSole] = useState("");
  const [gst, setGst] = useState("");
  const [extra, setExtra] = useState<Record<string, string>>({});
  // Each opening starts unanswered.
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSole("");
    setGst("");
    setExtra({});
  }, [open]);

  const [yes] = content.soleProprietor.options;
  const isSole = sole === yes;
  const questions = content.questions ?? [];
  const askGst = isSole && !!content.gstCertificate;
  const ready = !!sole && (!askGst || !!gst) && questions.every((q) => extra[q.key]?.trim());
  const submit = () => onContinue({ soleProprietor: isSole, gstCertificate: askGst && gst === content.gstCertificate?.options[0], extra });

  return (
    <SideDrawer
      open={open}
      onClose={onClose}
      title={content.title}
      closeLabel={content.closeLabel}
      width={480}
      footer={
        <Button block arrow disabled={!ready} onClick={submit}>
          {content.continueLabel}
        </Button>
      }
    >
      <div className={styles.fields}>
        {questions.map((q) => {
          const value = extra[q.key] ?? "";
          const set = (v: string) => setExtra((s) => ({ ...s, [q.key]: v }));
          return q.options ? (
            <SegmentedField key={q.key} label={q.label} mandatory options={q.options} notes={q.notes} value={value} status={value ? "success" : "empty"} onChange={set} />
          ) : (
            <InteractiveInput key={q.key} label={q.label} mandatory placeholder={q.placeholder} infoTooltip={q.infoTooltip} inputMode="numeric" maxLength={3} value={value} status={value ? "success" : "empty"} onChange={(v) => set(v.replace(/\D/g, ""))} />
          );
        })}
        <SegmentedField
          label={content.soleProprietor.label}
          mandatory
          options={content.soleProprietor.options}
          value={sole}
          status={sole ? "success" : "empty"}
          onChange={(v) => {
            setSole(v);
            if (v !== yes) setGst("");
          }}
        />
        {askGst && content.gstCertificate && (
          <SegmentedField
            label={content.gstCertificate.label}
            mandatory
            options={content.gstCertificate.options}
            value={gst}
            status={gst ? "success" : "empty"}
            onChange={setGst}
          />
        )}
      </div>
    </SideDrawer>
  );
}
