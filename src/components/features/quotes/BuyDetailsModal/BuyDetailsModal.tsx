"use client";

import { useEffect, useState } from "react";
import { SideDrawer } from "@/components/ui/SideDrawer";
import { SegmentedField } from "@/components/ui/SegmentedField";
import { Button } from "@/components/ui/Button";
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
  // Each opening starts unanswered.
  useEffect(() => {
    if (!open) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSole("");
    setGst("");
  }, [open]);

  const [yes] = content.soleProprietor.options;
  const isSole = sole === yes;
  const ready = !!sole && (!isSole || !!gst);
  const submit = () => onContinue({ soleProprietor: isSole, gstCertificate: isSole && gst === content.gstCertificate.options[0] });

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
        {isSole && (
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
