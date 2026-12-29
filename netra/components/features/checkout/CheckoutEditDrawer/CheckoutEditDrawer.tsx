"use client";

import { useEffect, useRef, useState } from "react";
import { SideDrawer } from "@netra/components/ui/SideDrawer";
import { Button } from "@netra/components/ui/Button";
import type { CheckoutContent } from "@netra/types/checkout";
import { VerificationStep } from "../LiveSteps/VerificationStep";
import { usePurchase, type Any } from "../LiveSteps/purchase";
import styles from "./CheckoutEditDrawer.module.css";

/**
 * Edits Verification from Review in a side drawer, on the classic flow's state. Save runs the
 * classic review edit (updateStep: saves and initiates the insurer payment again); closing
 * without saving puts the earlier values back. Billing is locked once saved.
 */
export function CheckoutEditDrawer({ open, content, onClose }: { open: boolean; content: CheckoutContent; onClose: () => void }) {
  const { p, S } = usePurchase();
  const [saving, setSaving] = useState(false);
  const before = useRef<Any>(null);

  useEffect(() => {
    if (!open) return;
    before.current = {
      company: { ...p.companyDetails },
      files: { ...p.fileName },
      invalid: { ...p.companyInvalid },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a snapshot each time it opens
  }, [open]);

  const restore = () => {
    const b = before.current;
    if (!b) return;
    p.setCompanyDetails(b.company);
    p.setFileName(b.files);
    p.setCompanyInvalid(b.invalid);
  };

  const invalid = [S.COMPANY_DETAILS, S.KYC_DETAILS].some((s) => p.isContinueDisabledEdit(s));
  const save = async () => {
    if (!open || invalid || saving) return;
    setSaving(true);
    try {
      if (await p.updateStep(S.KYC_DETAILS)) {
        before.current = null;
        onClose();
      }
    } finally {
      setSaving(false);
    }
  };
  const close = () => {
    if (saving) return;
    restore();
    before.current = null;
    onClose();
  };

  return (
    <SideDrawer
      open={open}
      onClose={close}
      title={content.steps.review.sectionTitles.verification}
      closeLabel={content.drawer.closeLabel}
      width={480}
      sheetOnMobile
      footer={
        <Button block disabled={invalid || saving || !!p.isLoading} aria-busy={saving || undefined} onClick={() => void save()}>
          {saving ? "Please wait…" : content.drawer.saveLabel}
        </Button>
      }
    >
      <div className={styles.body}>
        <VerificationStep content={content} stacked />
      </div>
    </SideDrawer>
  );
}
