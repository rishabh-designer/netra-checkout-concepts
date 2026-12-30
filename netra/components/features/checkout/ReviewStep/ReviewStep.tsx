"use client";

import dayjs from "dayjs";
import type { CheckoutContent } from "@netra/types/checkout";
import { formatInr } from "@netra/lib/format";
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

/** An amount as saved ("15000.00"), in rupees; as it is when it's not a number. */
const rupees = (v: unknown) => (v != null && v !== "" && Number.isFinite(Number(v)) ? formatInr(Number(v)) : text(v));

/** A saved list pick's name (`{ name, value }`); a pincode keeps only its value. */
const pick = (v: unknown) => {
  const { name, value } = (v ?? {}) as { name?: string; value?: string | number };
  return text(name || value);
};

/**
 * Review's read-back: Billing (locked once saved), Workmen's Compensation's Project Details (read only, as on the
 * classic Review) and Verification (Edit Details opens its drawer).
 */
export function LiveReviewStep({ content, onEdit }: { content: CheckoutContent; onEdit: () => void }) {
  const { p, standard, isGoDigit, isChola, isIcici, isMagma } = usePurchase();
  const copy = content.steps.review;
  const other = !!p.alternateContactPerson;
  const user = p.userDetails ?? {};
  const alt = p.alternateContactPersonDetails ?? {};
  const c = p.companyDetails ?? {};
  const uploaded = (v: unknown) => (v ? copy.uploadedLabel : EMPTY);
  const phone = other ? alt.buyer_mobile : user.mobile;

  // Shown once the project's answers are loaded (a reload on Review doesn't load them).
  const project = p.projectDetails ?? {};
  const w = project.workerDetails ?? {};
  const projectCopy = content.steps.project;
  const projectRows: Row[] = !w.totalEmployees
    ? []
    : [
        ...(w.occupancy ? [{ key: "business", label: "Type of Business", value: text(w.occupancy) }] : []),
        { key: "workers", label: projectCopy.workersLabel, value: text(w.totalEmployees) },
        { key: "salary", label: projectCopy.salaryLabel, value: rupees(w.totalSalary) },
        ...((isChola || isIcici) && w.workerType?.name
          ? [{ key: "work", label: isIcici ? projectCopy.natureOfWorkLabel : projectCopy.workerTypeLabel, value: text(w.workerType.name) }]
          : []),
        ...(project.panIndiaRiskLocation && !isMagma
          ? [{ key: "location", label: "Risk Location", value: projectCopy.allIndiaLabel }]
          : [
              { key: "riskPincode", label: "Risk Pincode", value: pick(w.pincode) },
              { key: "riskState", label: projectCopy.riskStateLabel, value: pick(w.state) },
              { key: "riskCity", label: projectCopy.riskCityLabel, value: pick(w.city) },
              { key: "riskAddress", label: projectCopy.riskAddressLabel, value: text(w.address), wide: true },
            ]),
      ];

  const companyRow: Row = { key: "company", label: p.isSoleProprietor ? "Trade Name" : "Company Name", value: text(user.company_name) };
  const nameRow: Row = { key: "name", label: "Full Name", value: text(other ? alt.buyer_name : user.user_name) };

  const sections: { id: string; title: string; rows: Row[]; edit?: "locked" | "open" }[] = [
    {
      id: "billing",
      title: copy.sectionTitles.billing,
      edit: "locked",
      rows: [
        ...(standard ? [nameRow, companyRow] : [companyRow, nameRow]),
        { key: "phone", label: standard ? "Mobile Number" : "Phone Number", value: phone ? `+91 ${formatPhone(String(phone))}` : EMPTY },
        { key: "email", label: "Email Address", value: text(other ? alt.buyer_email : user.email) },
      ],
    },
    ...(projectRows.length ? [{ id: "project", title: "Project Details", rows: projectRows }] : []),
    {
      id: "verification",
      title: copy.sectionTitles.verification,
      edit: "open",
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
        <section key={s.id} className={styles.section} data-locked={s.edit === "locked" || undefined}>
          <header className={styles.strip}>
            <h3 className={styles.stripTitle}>{s.title}</h3>
            {s.edit && (
              <button
                type="button"
                className={styles.edit}
                disabled={s.edit === "locked"}
                data-tooltip={s.edit === "locked" ? copy.lockedEditTip : undefined}
                onClick={s.edit === "locked" ? undefined : onEdit}
              >
                {copy.editLabel}
              </button>
            )}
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
