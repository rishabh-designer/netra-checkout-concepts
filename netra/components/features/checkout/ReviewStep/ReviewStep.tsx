"use client";

import dayjs from "dayjs";
import type { CheckoutContent } from "@netra/types/checkout";
import { formatPhone } from "@netra/lib/utils";
import { usePurchase } from "../LiveSteps/purchase";
import styles from "./ReviewStep.module.css";

interface Row {
  key: string;
  label: string;
  value: string;
  wide?: boolean;
}

const EMPTY = "-";
const text = (v: unknown) => (v == null || v === "" ? EMPTY : String(v));

/** Review's read-back: Billing (locked once saved) and Verification (Edit Details opens its drawer). */
export function LiveReviewStep({ content, onEdit }: { content: CheckoutContent; onEdit: () => void }) {
  const { p, isGoDigit, isChola } = usePurchase();
  const copy = content.steps.review;
  const other = !!p.alternateContactPerson;
  const user = p.userDetails ?? {};
  const alt = p.alternateContactPersonDetails ?? {};
  const c = p.companyDetails ?? {};
  const uploaded = (v: unknown) => (v ? copy.uploadedLabel : EMPTY);
  const phone = other ? alt.buyer_mobile : user.mobile;

  const sections: { id: "billing" | "verification"; rows: Row[]; locked: boolean }[] = [
    {
      id: "billing",
      locked: true,
      rows: [
        { key: "company", label: "Company Name", value: text(user.company_name) },
        { key: "name", label: "Full Name", value: text(other ? alt.buyer_name : user.user_name) },
        { key: "phone", label: "Phone Number", value: phone ? `+91 ${formatPhone(String(phone))}` : EMPTY },
        { key: "email", label: "Email Address", value: text(other ? alt.buyer_email : user.email) },
      ],
    },
    {
      id: "verification",
      locked: false,
      rows: [
        { key: "gst", label: "Company GST Number", value: text(c.gst_no) },
        { key: "pan", label: "Company PAN", value: text(c.pan_no) },
        { key: "gstFile", label: "GSTIN Upload", value: uploaded(c.gst_file) },
        ...(isGoDigit ? [] : [{ key: "panFile", label: "Company PAN Card Upload", value: uploaded(c.pan_card) }]),
        { key: "pincode", label: "Pincode", value: text(c.pincode) },
        { key: "place", label: "Place of Incorporation", value: text(c.place_of_incorporation) },
        { key: "date", label: "Incorporation Date", value: c.incorporation_date && dayjs(c.incorporation_date).isValid() ? dayjs(c.incorporation_date).format("DD/MM/YYYY") : EMPTY },
        ...(isChola ? [{ key: "area", label: "Area Code", value: text(c.area_code) }] : []),
        { key: "address", label: "Address", value: text(c.address), wide: true },
      ],
    },
  ];

  return (
    <div className={styles.sections}>
      {sections.map((s) => (
        <section key={s.id} className={styles.section} data-locked={s.locked || undefined}>
          <header className={styles.strip}>
            <h3 className={styles.stripTitle}>{copy.sectionTitles[s.id]}</h3>
            <button
              type="button"
              className={styles.edit}
              disabled={s.locked}
              data-tooltip={s.locked ? copy.lockedEditTip : undefined}
              onClick={s.locked ? undefined : onEdit}
            >
              {copy.editLabel}
            </button>
          </header>
          <dl className={styles.rows}>
            {s.rows.map((r) => (
              <div key={r.key} className={styles.cell} data-wide={r.wide || undefined}>
                <dt>{r.label}</dt>
                <dd>{r.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
