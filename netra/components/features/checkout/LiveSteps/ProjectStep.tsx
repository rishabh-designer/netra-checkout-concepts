"use client";

import { useContext } from "react";
import { ToWords } from "to-words";
import L1QuestionContext from "@/ContextAPI/L1Question";
import { DEFAULT_ICICI_COVERS, ICICI_COVER_OPTIONS, loadCities, loadPincodes } from "@/component/PurchaseFlow/workerLists";
import { ToggleSwitch } from "@netra/components/ui/ToggleSwitch";
import type { CheckoutContent } from "@netra/types/checkout";
import { CheckoutField } from "../CheckoutField";
import grid from "../StepForm/StepForm.module.css";
import styles from "./ProjectStep.module.css";
import { usePurchase, type Any } from "./purchase";

const toWords = new ToWords({
  localeCode: "en-IN",
  converterOptions: { currency: false, ignoreDecimal: false, ignoreZeroCurrency: false, doNotAddOnly: true },
});

/** A list option: `{ name, value }`, as the classic flow keeps the picked state, city and pincode. */
interface Pick {
  name?: string;
  value?: string | number;
}

/**
 * Workmen's Compensation's Project Details on the classic purchase flow's state (the design's WC Project step):
 * Worker Details with the read-only "Type of Business" line, then Risk Location To Be Covered under its own title
 * with an "All India Coverage" switch; off, the risk address and its state, city and pincode. The site's lists go
 * state, then city, then pincode. ICICI adds its optional covers. Loading and saving stay the classic step's.
 */
export function ProjectStep({ content, stacked = false }: { content: CheckoutContent; stacked?: boolean }) {
  const { p, isChola, isIcici: icici, isMagma } = usePurchase();
  /* eslint-disable-next-line @typescript-eslint/no-explicit-any -- the site's context is untyped JS */
  const { L1Answer = [] } = useContext(L1QuestionContext) as any;
  const copy = content.steps.project;
  const project = p.projectDetails ?? {};
  const w = project.workerDetails ?? {};
  const invalid = project.invalid ?? {};
  const missing = !!project.error;
  const specificOnly = isMagma;
  const allIndia = !specificOnly && !!project.panIndiaRiskLocation;

  // The classic validation's message for a field (it sets `invalid[key]` when Continue is pressed).
  const flagged = (key: string): string | null => (typeof invalid[key] === "string" && invalid[key] ? invalid[key] : null);
  const change = (key: string, value: unknown) => {
    if (key === "totalEmployees" || key === "totalSalary") p.setIsWorkerDetailsChanged(true);
    p.updateWorkerDetails({ [key]: value });
  };

  const states: Any[] = project.stateList ?? [];
  const cities: Any[] = project.cityList ?? [];
  const pincodes: Any[] = project.pincodeList ?? [];
  const workerTypes: Any[] = project.workerTypeList ?? [];
  const nameOf = (v: unknown) => (v && typeof v === "object" ? String((v as Pick).name ?? "") : "");
  const valueOf = (v: unknown) => (v && typeof v === "object" ? (v as Pick).value : undefined);

  const pickState = async (name: string) => {
    const s = states.find((x) => x.state_name === name);
    if (!s) return;
    change("state", { name: s.state_name, value: s.state_code, data: s });
    change("city", "");
    change("pincode", "");
    p.setCityList(await loadCities(s.state_code));
  };
  const pickCity = async (name: string) => {
    const c = cities.find((x) => x.city_district_name === name);
    if (!c) return;
    change("city", { name: c.city_district_name, value: c.city_district_code, data: c });
    change("pincode", "");
    p.setPincodeList(await loadPincodes(c.city_district_code));
  };
  const pickPincode = (name: string) => {
    const pin = pincodes.find((x) => String(x.pincode) === name);
    if (pin) change("pincode", { name: String(pin.pincode), value: pin.pincode, data: pin });
  };

  const salary = parseInt(String(w.totalSalary ?? ""), 10);
  const salaryWords = Number.isNaN(salary) ? undefined : `Rupees ${toWords.convert(salary)}`;
  const salaryError = invalid.totalSalary || (missing && !w.totalSalary) ? copy.salaryRequired : !Number.isNaN(salary) && salary < 5000 ? copy.salaryMin : null;

  // ICICI's cashless facility needs medical expenses cover, from the onboarding answer.
  const medical = L1Answer.find((a: Any) => a?.question?.leadSchemaName === "mx_medex_opted");
  let medicalAnswer = medical?.answerText;
  try {
    medicalAnswer = JSON.parse(medicalAnswer);
  } catch {
    // Not JSON: the raw answer.
  }
  const noMedical = String(medicalAnswer ?? "").trim().toLowerCase() === "no";
  const covers = { ...DEFAULT_ICICI_COVERS, ...(w.iciciCovers ?? {}) } as Record<string, boolean>;
  const coverOptions = (ICICI_COVER_OPTIONS as [string, string][]).filter(([key]) => key !== "cashlessFacility" || !noMedical);

  const select = (label: string) => copy.selectPlaceholder.replace("{label}", label);
  const workerTypeName = workerTypes.find((t) => t.id === valueOf(w.workerType))?.displayValue ?? nameOf(w.workerType);

  return (
    <div className={grid.parts}>
      <div className={grid.part}>
        {w.occupancy && <p className={styles.subline}>{copy.businessLine.replace("{business}", String(w.occupancy))}</p>}
        <div className={grid.grid} data-stacked={stacked || undefined}>
          <CheckoutField
            label={copy.workersLabel}
            mandatory
            inputMode="numeric"
            maxLength={6}
            value={String(w.totalEmployees ?? "")}
            onChange={(v) => change("totalEmployees", v.replace(/\D/g, "").replace(/^0+/, ""))}
            error={invalid.totalEmployees || (missing && !w.totalEmployees) ? copy.workersRequired : null}
            placeholder={copy.workersPlaceholder}
          />
          <CheckoutField
            label={copy.salaryLabel}
            mandatory
            prefix="₹"
            inputMode="numeric"
            maxLength={11}
            value={String(w.totalSalary ?? "")}
            onChange={(v) => change("totalSalary", v.replace(/\D/g, ""))}
            error={salaryError}
            note={salaryError ? undefined : salaryWords}
            placeholder={copy.salaryPlaceholder}
          />
          {(isChola || icici) && (
            <div className={grid.full}>
              <CheckoutField
                label={icici ? copy.natureOfWorkLabel : copy.workerTypeLabel}
                mandatory
                control="select"
                searchable
                options={workerTypes.map((t) => String(t.displayValue))}
                value={workerTypeName}
                onChange={(name) => {
                  const t = workerTypes.find((x) => String(x.displayValue) === name);
                  if (t) change("workerType", { name: t.displayValue, value: t.id });
                }}
                error={flagged("workerType")}
                placeholder={select(icici ? copy.natureOfWorkLabel : copy.workerTypeLabel)}
              />
            </div>
          )}
        </div>
      </div>

      <div className={grid.part}>
        <div className={styles.partHead}>
          <h2 className={grid.partTitle}>{copy.riskTitle}</h2>
          {!specificOnly && (
            <span className={styles.chip}>
              <ToggleSwitch
                size="sm"
                label={copy.allIndiaLabel}
                checked={allIndia}
                onChange={(on) => {
                  p.setPanIndiaRiskLocation(on);
                  p.setIsWorkerDetailsChanged(true);
                }}
              />
            </span>
          )}
        </div>
        <hr className={grid.partRule} />
        {!allIndia && (
          <div className={grid.grid} data-stacked={stacked || undefined} data-trio={!stacked || undefined}>
            <div className={grid.full}>
              <CheckoutField
                label={copy.riskAddressLabel}
                mandatory
                control="textarea"
                value={String(w.address ?? "")}
                onChange={(v) => change("address", v)}
                error={invalid.address || (missing && !w.address) ? copy.riskAddressRequired : null}
                placeholder={copy.riskAddressPlaceholder}
              />
            </div>
            <CheckoutField
              label={copy.riskStateLabel}
              mandatory
              control="select"
              searchable
              options={states.map((s) => String(s.state_name))}
              value={nameOf(w.state)}
              onChange={(name) => void pickState(name)}
              error={flagged("state")}
              placeholder={select(copy.riskStateLabel)}
            />
            <CheckoutField
              label={copy.riskCityLabel}
              mandatory
              control="select"
              searchable
              options={cities.map((c) => String(c.city_district_name))}
              value={nameOf(w.city)}
              onChange={(name) => void pickCity(name)}
              error={flagged("city")}
              locked={!valueOf(w.state)}
              placeholder={valueOf(w.state) ? select(copy.riskCityLabel) : copy.stateFirst}
            />
            <CheckoutField
              label={copy.riskPincodeLabel}
              mandatory
              control="select"
              searchable
              options={pincodes.map((x) => String(x.pincode))}
              value={valueOf(w.pincode) != null ? String(valueOf(w.pincode)) : ""}
              onChange={pickPincode}
              error={flagged("pincode")}
              locked={!valueOf(w.city)}
              placeholder={valueOf(w.city) ? select(copy.riskPincodeLabel) : copy.cityFirst}
            />
          </div>
        )}
      </div>

      {icici && (
        <div className={grid.part}>
          <h2 className={grid.partTitle}>{copy.coversTitle}</h2>
          <hr className={grid.partRule} />
          <div className={styles.covers}>
            {coverOptions.map(([key, label]) => (
              <ToggleSwitch
                key={key}
                label={label}
                checked={covers[key] === true}
                onChange={(on) => {
                  p.updateWorkerDetails({ iciciCovers: { ...covers, [key]: on } });
                  p.setIsWorkerDetailsChanged(true);
                }}
                className={styles.cover}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
