"use client";

import { useContext, useEffect, useState } from "react";
import dayjs from "dayjs";
import { getAreaCodeList } from "@/services/marineService";
import { isValidGST, isValidPAN } from "@/utils/validation";
import CompanyDetails from "@/component/PurchaseFlow/CompanyDetails";
import KYC from "@/component/PurchaseFlow/KYC";
import { UploadField } from "@netra/components/ui/UploadField";
import type { CheckoutContent } from "@netra/types/checkout";
import { CheckoutField } from "../CheckoutField";
import grid from "../StepForm/StepForm.module.css";
import { usePurchase, type Any } from "./purchase";
import StateContext from "@/StateContext";
import { productUiFor } from "@netra/lib/live/product-ui";

type FileKey = "gst_file" | "pan_card";

/** dayjs-readable date to DD/MM/YYYY, "" if none. */
const shown = (v: unknown) => (v && dayjs(v as string).isValid() ? dayjs(v as string).format("DD/MM/YYYY") : "");

/** Typed DD/MM/YYYY (slashes added as you type). */
const asDate = (v: string) => {
  const d = v.replace(/\D/g, "").slice(0, 8);
  return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join("/");
};

/** DD/MM/YYYY to YYYY-MM-DD, or "" unless it's a real date not in the future. */
function isoOf(text: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text);
  if (!m) return "";
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  const d = dayjs(iso);
  return d.isValid() && d.format("YYYY-MM-DD") === iso && !d.isAfter(dayjs(), "day") ? iso : "";
}

/**
 * Verification: KYC (the GST certificate and PAN card, each with its number) then the company's
 * registration details, on the classic purchase flow's state, uploads and OCR. A sole proprietor
 * without a GSTIN gets the classic forms.
 */
export function VerificationStep({ content, stacked = false }: { content: CheckoutContent; stacked?: boolean }) {
  const { p, sole, isFutureGenerali, isGoDigit, isChola } = usePurchase();
  const { currentProduct } = useContext(StateContext) as Any;
  // The WC design: Pincode, Place of Incorporation and Incorporation Date in one row, under the address.
  const trio = productUiFor(currentProduct).companyRow;
  const copy = content.upload;
  const c = p.companyDetails ?? {};
  const files = p.fileName ?? {};
  const invalid = p.companyInvalid ?? {};
  const [reading, setReading] = useState<FileKey | null>(null);
  const [dateText, setDateText] = useState(() => shown(c.incorporation_date));
  const [areas, setAreas] = useState<{ name: string; value: string }[]>([]);

  // Saved details arrive after mount: show their date once.
  useEffect(() => {
    if (c.incorporation_date && !isoOf(dateText)) setDateText(shown(c.incorporation_date));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- when the saved date changes
  }, [c.incorporation_date]);

  // Cholamandalam asks for the area code within the pincode.
  useEffect(() => {
    if (!isChola || String(c.pincode ?? "").length !== 6) return setAreas([]);
    let current = true;
    getAreaCodeList(c.pincode).then((res: Any) => {
      if (current && Array.isArray(res)) setAreas(res.map((r: Any) => ({ name: String(r.area), value: String(r.area_code) })));
    });
    return () => {
      current = false;
    };
  }, [isChola, c.pincode]);

  if (sole) {
    return (
      <div data-classic="">
        <CompanyDetails isReview={stacked} />
        <KYC isReview={stacked} isRetry={false} />
      </div>
    );
  }

  const set = (key: string, value: unknown) => p.setCompanyDetails({ ...c, [key]: value });
  const upload = async (file: File, key: FileKey) => {
    setReading(key);
    try {
      await p.handleFileUpload([file], key);
    } finally {
      setReading(null);
    }
  };
  const setNumber = (key: "gst_no" | "pan_no", raw: string) => {
    const value = raw.toUpperCase().replace(/\s/g, "");
    set(key, value);
    const ok = key === "gst_no" ? isValidGST(value) : isValidPAN(value);
    p.setCompanyInvalid((prev: Any) => ({ ...prev, [key]: !value || !ok }));
  };

  const gstReady = !!files.gst_file;
  const gstReading = reading === "gst_file";
  const number = (key: "gst_no" | "pan_no", label: string, max: number) => (
    <CheckoutField
      label={label}
      mandatory
      value={gstReading ? "" : String(c[key] ?? "")}
      onChange={(v) => setNumber(key, v)}
      maxLength={max}
      locked={!gstReady || gstReading}
      status={gstReading ? "loading" : undefined}
      placeholder={gstReading ? copy.readingLabel : key === "gst_no" ? "Enter GST Number" : "Enter PAN Number"}
      note={!gstReady && !gstReading ? copy.gstFirst : undefined}
      error={invalid[key] && c[key] ? (key === "gst_no" ? "GST numbers look like 29ABCDE1234F1Z5" : "PAN numbers look like ABCDE1234F") : null}
    />
  );
  const pincode = String(c.pincode ?? "");
  const area = areas.find((a) => a.value === String(c.area_code ?? ""));

  const pincodeField = (
    <CheckoutField
      label="Pincode"
      mandatory
      inputMode="numeric"
      maxLength={6}
      value={pincode}
      onChange={(v) => set("pincode", v.replace(/\D/g, "").slice(0, 6))}
      error={pincode && pincode.length !== 6 ? "Pincodes have 6 digits" : invalid.pincode ? "Please enter valid 6-digit pincode" : null}
      placeholder="Enter Pincode"
    />
  );
  const placeField = (
    <CheckoutField
      label="Place of Incorporation"
      mandatory
      value={String(c.place_of_incorporation ?? "")}
      onChange={(v) => /^[a-zA-Z\s]*$/.test(v) && set("place_of_incorporation", v)}
      error={invalid.place_of_incorporation ? "Please enter place of incorporation" : null}
      placeholder="Enter Place of Incorporation"
    />
  );
  const addressField = (
    <div className={grid.full}>
      <CheckoutField
        label="Address"
        mandatory
        control="textarea"
        tooltip="This address will be used for all policy-related communication."
        value={String(c.address ?? "")}
        onChange={(v) => set("address", v)}
        error={invalid.address ? "Please enter address" : null}
        placeholder="Enter your company's registered address"
      />
    </div>
  );
  const dateField = (
    <CheckoutField
      label="Incorporation Date"
      mandatory
      inputMode="numeric"
      maxLength={10}
      value={dateText}
      onChange={(v) => {
        const text = asDate(v);
        setDateText(text);
        set("incorporation_date", isoOf(text));
      }}
      error={dateText.length === 10 && !isoOf(dateText) ? "Enter a real date, not in the future" : invalid.incorporation_date ? "Please enter incorporation date" : null}
      placeholder="DD/MM/YYYY"
    />
  );
  const areaField = isChola && (
    <CheckoutField
      label="Area Code"
      mandatory
      control="select"
      searchable={areas.length > 8}
      options={areas.map((a) => a.name)}
      value={area?.name ?? ""}
      onChange={(name) => set("area_code", areas.find((a) => a.name === name)?.value ?? null)}
      locked={!areas.length}
      error={invalid.area_code ? "Please select area code" : null}
      placeholder={pincode.length === 6 ? "Select Area Code" : "Enter the pincode first"}
    />
  );

  return (
    <div className={grid.parts}>
      <div className={grid.grid} data-stacked={stacked || undefined} data-kyc>
        <div className={grid.kycColumn}>
          <UploadField
            label="Upload a PDF of Your Company GST Certificate"
            title="Upload Company GST"
            mandatory
            fileName={files.gst_file ?? ""}
            onFile={(f) => void upload(f, "gst_file")}
            busy={gstReading}
            extensions={[".pdf"]}
            copy={copy}
          />
          {number("gst_no", "Company GST Number", 15)}
        </div>
        <div className={grid.kycColumn}>
          {!isGoDigit && (
            <UploadField
              label="Upload a PDF or an Image of Your Company PAN Card"
              title="Upload Company PAN Card"
              mandatory={isFutureGenerali}
              fileName={files.pan_card ?? ""}
              onFile={(f) => void upload(f, "pan_card")}
              busy={reading === "pan_card"}
              copy={copy}
            />
          )}
          {number("pan_no", "Company PAN", 10)}
        </div>
      </div>

      <div className={grid.part}>
        <h2 className={grid.partTitle}>{content.steps.verification.companyTitle}</h2>
        <hr className={grid.partRule} />
        {trio ? (
          <div className={grid.grid} data-stacked={stacked || undefined} data-trio={!stacked || undefined}>
            {addressField}
            {pincodeField}
            {placeField}
            {dateField}
            {areaField}
          </div>
        ) : (
          <div className={grid.grid} data-stacked={stacked || undefined}>
            {pincodeField}
            {placeField}
            {addressField}
            {dateField}
            {areaField}
          </div>
        )}
      </div>
    </div>
  );
}
