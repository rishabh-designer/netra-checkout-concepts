"use client";

import { formatPhone } from "@netra/lib/utils";
import { CheckoutField } from "../CheckoutField";
import grid from "../StepForm/StepForm.module.css";
import { usePurchase } from "./purchase";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Name as the classic form takes it: letters and spaces, each word capitalised. */
const asName = (v: string) => v.replace(/[^a-zA-Z\s]/g, "").toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());

/**
 * Billing (Primary Policy Details) on the classic purchase flow's state. The standard checkout calls it Primary:
 * the name first, and the live site's labels.
 */
export function BillingStep({ stacked = false }: { stacked?: boolean }) {
  const { p, sole, standard } = usePurchase();
  const other = !!p.alternateContactPerson;
  const user = p.userDetails ?? {};
  const alt = p.alternateContactPersonDetails ?? {};
  const errors = p.errors ?? {};
  const set = (key: string, value: string) => p.handleStep1Change(key, { target: { value } });

  const name = other ? alt.buyer_name ?? "" : user.user_name ?? "";
  const phone = other ? alt.buyer_mobile ?? "" : user.mobile ?? "";
  const email = other ? alt.buyer_email ?? "" : user.email ?? "";
  const company = user.company_name ?? "";
  const nameError = errors[other ? "buyer_name" : "user_name"] || (name && name.trim().length < 3 ? "Enter at least 3 letters" : null);
  const phoneError = errors.buyer_mobile || (other && phone && !/^\d{10}$/.test(phone) ? "Enter a 10-digit mobile number" : null);
  const emailError = errors[other ? "buyer_email" : "email"] || (email && !EMAIL.test(email) ? "Enter a valid email address" : null);

  const companyField = !sole && (
    <CheckoutField
      label={p.isSoleProprietor ? "Trade Name As Per GSTIN" : standard ? "Company Name As Per PAN Or GSTIN" : "Company Name"}
      // The standard labels already say it.
      tooltip={standard ? undefined : "As on your PAN or GST certificate"}
      mandatory
      value={company}
      // Locked: it's the company being insured, saved at the lead step.
      locked
      onChange={(v) => set("company_name", v.replace(/[^a-zA-Z0-9.\s]/g, ""))}
      error={errors.company_name || null}
      placeholder="Company Name"
    />
  );

  return (
    <div className={grid.grid} data-stacked={stacked || undefined}>
      {!standard && companyField}
      <CheckoutField
        label={standard ? "Full Name As Per PAN" : other ? "Full Name" : "Your Full Name"}
        tooltip={standard ? undefined : "As on the PAN card"}
        mandatory
        value={name}
        onChange={(v) => set(other ? "buyer_name" : "user_name", asName(v))}
        error={nameError}
        placeholder="Enter Full Name"
      />
      {standard && companyField}
      <CheckoutField
        label={standard ? "Mobile Number" : other ? "Phone Number" : "Your Phone Number"}
        mandatory
        prefix="+91"
        inputMode="tel"
        value={formatPhone(phone)}
        locked={!other}
        onChange={(v) => set("buyer_mobile", v.replace(/\D/g, "").slice(0, 10))}
        error={phoneError}
        placeholder="0000 000 000"
      />
      <CheckoutField
        label={standard || other ? "Email Address" : "Your Email Address"}
        mandatory
        inputMode="email"
        value={email}
        onChange={(v) => set(other ? "buyer_email" : "email", v.trim())}
        error={emailError}
        placeholder="Enter Email Address"
      />
    </div>
  );
}
