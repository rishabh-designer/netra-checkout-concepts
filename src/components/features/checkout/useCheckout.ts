"use client";

import { useCallback, useMemo } from "react";
import { mirrorCase, useQuoteFlow, type DoCaseId } from "@/lib/quote-flow";
import { formatPhone } from "@/lib/utils";
import { placeForPincode, statusFor, validateField } from "@/lib/checkout";
import { wcPathOf } from "@/lib/wc-checkout";
import type { CheckoutContent, CheckoutField, CheckoutPart, CheckoutShowIf, CheckoutUpload, WcFieldGroup, WcFormStep, WcPathId, WcStepContent } from "@/types/checkout";
import type { QuoteCardData } from "@/types/quotesPage";
import type { FieldStatus } from "@/components/ui/InteractiveInput";

/** Where the checkout keeps Verification's broker-mandate tick ("1" once given). */
export const MANDATE_KEY = "mandateGiven";

/** Set while "Buy in Another Person's Name" is on (Billing fields go manual). */
export const OTHER_PERSON_KEY = "otherPerson";

/** A WC step as it shows now: hidden fields and uploads left out, labels'
 *  tokens filled, dependent selects' options picked. */
export interface WcStepView {
  chrome: WcStepContent;
  fields: CheckoutField[];
  uploads: CheckoutUpload[];
  uploadsHint?: string;
  /** Groups with their sublines filled and only visible keys. */
  groups: { title?: string; subline?: string; fields: CheckoutField[]; trio: CheckoutField[]; toggle?: WcFieldGroup["toggle"] }[];
}

const WC_STEPS: WcFormStep[] = ["primary", "project", "company", "kyc"];
const isWcStep = (step: string): step is WcFormStep => (WC_STEPS as string[]).includes(step);

export interface CheckoutState {
  /** The D&O case the checkout runs as (WC's E as C, F as D). */
  caseId: DoCaseId;
  quote: QuoteCardData;
  /** The fields for a section (Billing, or the case's Company / KYC list), or
   *  the Verification step (KYC, then Company). */
  fieldsFor: (step: CheckoutPart) => CheckoutField[];
  /** Workmen's Compensation: the path the buy popup picked (undefined on D&O). */
  path?: WcPathId;
  /** A WC step for the current path; `read` resolves other fields' values
   *  (the edit drawer passes its draft). */
  wcStep: (step: WcFormStep, read?: (key: string) => string) => WcStepView | null;
  /** The live value of any key: a field's value (seed or edit), else the
   *  checkout's, else the flow's. */
  current: (key: string) => string;
  valueOf: (field: CheckoutField) => string;
  /** Status / validation for a field, optionally for a draft value (edit drawer). */
  statusOf: (field: CheckoutField, value?: string) => FieldStatus;
  errorOf: (field: CheckoutField, value?: string) => string | null;
  /** Current value of any key (uploads store the file name). */
  get: (key: string) => string;
  set: (patch: Record<string, string>) => void;
  /** The patch for one edit, plus anything it fills in (a pincode sets the
   *  Place of Incorporation). `current` reads the values being edited. */
  patchFor: (key: string, value: string, current: (key: string) => string) => Record<string, string>;
  otherPerson: boolean;
  setOtherPerson: (on: boolean) => void;
  /** The company's email domain, from the email on file ("studio2rs.in"). */
  companyDomain: string;
  /** Mandatory fields filled + valid, and uploads done on KYC. A guessed
   *  (fuzzy) value needs no tick: Save & Continue is the confirmation. */
  isComplete: (step: CheckoutPart) => boolean;
  /** How much of a step is done: its mandatory fields (filled and valid)
   *  and its uploads. */
  progressOf: (step: CheckoutPart) => { done: number; total: number };
  /** The upload (or a draft `value` for it) is still the document fetched
   *  from the MCA. */
  isFetched: (key: string, value?: string) => boolean;
  /** The upload a field's value was read off (OCR), while it still holds
   *  what was read; undefined once the customer changes it. */
  readFrom: (field: CheckoutField, value?: string) => string | undefined;
  /** The fields reading a document fills in. */
  ocrKeys: string[];
}

/** Marks a field the OCR filled: `ocr:<field>` = the upload it came from. */
const ocrKey = (field: string) => `ocr:${field}`;


/**
 * useCheckout — the checkout's view of the shared flow store. Seeds every field
 * from the lead flow (or the Case C fallback when opened cold), overlays what
 * the user has typed in checkout, and derives status / validation per field.
 * Usage: const co = useCheckout(content, fallbackQuote);
 */
export function useCheckout(content: CheckoutContent, fallbackQuote: QuoteCardData): CheckoutState {
  const { result, selectedQuote, checkout, setCheckout } = useQuoteFlow();
  // Workmen's Compensation runs D&O's checkout: E as Case C, F (an
  // existing customer) as Case D.
  const caseId: DoCaseId = mirrorCase(result?.caseId ?? "C");
  // WC's new customer (Case E): any detail the flow lacks (a skipped or reset
  // onboarding) falls back to Case E's own, so checkout never opens blank.
  const flow = content.paths && caseId !== "D" ? { ...content.fallbackValues, ...result?.values } : (result?.values ?? content.fallbackValues);
  const companyName = result?.companyName || content.fallbackCompanyName;
  const otherPerson = checkout[OTHER_PERSON_KEY] === "1";
  // Documents the MCA already returned (Case A): they stand in for uploads
  // until the customer swaps one out.
  // Workmen's Compensation: its own steps, on the path the buy popup picked.
  const wc = content.paths;
  // WC's existing customer (Case F, mirrored to D): their details on file.
  const onFile = wc && caseId === "D" ? wc.existing : undefined;
  const fetched = useMemo(() => (wc ? (onFile?.files ?? {}) : (content.steps.kyc.fetched?.[caseId] ?? {})), [wc, onFile, content, caseId]);
  const get = useCallback((key: string) => checkout[key] ?? fetched[key] ?? "", [checkout, fetched]);
  const withFile = useCallback(
    (f: CheckoutField): CheckoutField => (onFile?.values[f.key] !== undefined ? { ...f, value: onFile.values[f.key], status: "verified" } : f),
    [onFile],
  );
  const path = wc ? wcPathOf(get) : undefined;

  const seedOf = useCallback(
    (field: CheckoutField) => {
      const raw = field.seedFrom === "companyName" ? companyName : field.seedFrom ? flow[field.seedFrom] ?? "" : field.value ?? "";
      return field.validate === "phone" ? formatPhone(raw) : raw;
    },
    [companyName, flow],
  );

  const valueOf = useCallback((field: CheckoutField) => checkout[field.key] ?? seedOf(field), [checkout, seedOf]);

  // Every field of the WC path (all steps, hidden ones too), by key.
  const wcAll = useMemo(() => {
    if (!wc || !path) return new Map<string, CheckoutField>();
    return new Map(WC_STEPS.flatMap((s) => wc.byPath[path][s].fields.map((f) => [f.key, withFile(f)] as const)));
  }, [wc, path, withFile]);

  const current = useCallback(
    (key: string) => {
      const f = wcAll.get(key);
      return f ? valueOf(f) : (checkout[key] ?? flow[key] ?? "");
    },
    [wcAll, valueOf, checkout, flow],
  );

  const wcStep = useCallback(
    (step: WcFormStep, read: (key: string) => string = current): WcStepView | null => {
      if (!wc || !path) return null;
      const chrome = wc.byPath[path][step];
      const shown = (rule?: CheckoutShowIf) => !rule || (rule.equals === undefined ? !!read(rule.key).trim() : read(rule.key) === rule.equals);
      const fill = (text: string) => text.replace(/\{(\w+)\}/g, (m, token: string) => read(wc.tokens[token] ?? token) || m);
      // A line that is all about its value (the business type): left out
      // when a token has nothing to fill it, never shown as "{business}".
      const fillOrOmit = (text: string) => {
        let missing = false;
        const out = text.replace(/\{(\w+)\}/g, (_, token: string) => {
          const v = read(wc.tokens[token] ?? token);
          if (!v) missing = true;
          return v;
        });
        return missing ? undefined : out;
      };
      const fields = chrome.fields
        .filter((f) => shown(f.showIf))
        .map(withFile)
        .map((f): CheckoutField => {
          const parent = f.dependsOn && read(f.dependsOn.key);
          return {
            ...f,
            label: fill(f.label),
            reviewLabel: f.reviewLabel && fill(f.reviewLabel),
            placeholder: f.placeholder && fill(f.placeholder),
            ...(f.lockedUntil && !read(f.lockedUntil).trim() ? { locked: true } : {}),
            ...(f.dependsOn ? { options: (parent && wc.options[f.dependsOn.optionsFrom]?.[parent]) || [], locked: !parent || undefined } : {}),
          };
        });
      const uploads = (chrome.uploads ?? [])
        .filter((u) => shown(u.showIf))
        .map((u) => ({ ...u, label: fill(u.label), reviewLabel: fill(u.reviewLabel), title: fill(u.title) }));
      const byKey = new Map(fields.map((f) => [f.key, f]));
      const groups = (chrome.groups ?? [{ keys: chrome.fields.map((f) => f.key) }]).map((g) => ({
        title: g.title,
        toggle: g.toggle,
        subline: g.subline ? fillOrOmit(g.subline) : undefined,
        fields: g.keys.filter((k) => !g.trio?.includes(k)).flatMap((k) => byKey.get(k) ?? []),
        trio: (g.trio ?? []).flatMap((k) => byKey.get(k) ?? []),
      }));
      return { chrome, fields, uploads, uploadsHint: uploads.length && chrome.uploadsHint ? fill(chrome.uploadsHint) : undefined, groups };
    },
    [wc, path, current],
  );

  const fieldsFor = useCallback(
    (step: CheckoutPart) =>
      wc && isWcStep(step)
        ? (wcStep(step)?.fields ?? [])
        : step === "billing"
          ? content.steps.billing.fields
          : step === "verification"
            ? [...content.steps.kyc.cases[caseId], ...content.steps.company.cases[caseId]]
            : step === "company" || step === "kyc"
              ? content.steps[step].cases[caseId]
              : [],
    [content, caseId, wc, wcStep],
  );
  // Billing fields that swap to someone else's details (the company stays).
  const isPersonal = useCallback(
    (field: CheckoutField) =>
      !field.keepForOtherPerson &&
      (wc && path ? wc.byPath[path].primary.fields.some((f) => f.key === field.key) : content.steps.billing.fields.includes(field)),
    [content, wc, path],
  );

  // The company's email domain, from the email on file (studio2rs.in).
  const companyDomain = (flow.email ?? "").split("@")[1]?.trim().toLowerCase() ?? "";
  const errorOf = useCallback(
    (field: CheckoutField, value?: string) => {
      const v = value ?? valueOf(field);
      const error = validateField(field, v, content.validationMessages);
      if (error) return error;
      // Someone else buying for the company writes from the company's domain
      // (D&O: a company email; WC's businesses often use a personal one).
      if (!wc && otherPerson && field.validate === "email" && companyDomain && v.trim() && v.trim().split("@")[1]?.toLowerCase() !== companyDomain)
        return content.companyEmailMessage.replace("{domain}", companyDomain);
      return null;
    },
    [valueOf, content.validationMessages, content.companyEmailMessage, otherPerson, companyDomain, wc],
  );

  // What the OCR reads off a document for this case, and which upload a
  // field's current value came from (only while it still holds that value).
  const ocr = content.steps.kyc.ocr[caseId];
  const ocrKeys = useMemo(() => Object.keys(ocr), [ocr]);
  const readFrom = useCallback(
    (field: CheckoutField, value?: string) => {
      const source = checkout[ocrKey(field.key)];
      return source && (value ?? valueOf(field)) === ocr[field.key] ? source : undefined;
    },
    [checkout, ocr, valueOf],
  );

  const statusOf = useCallback(
    (field: CheckoutField, value?: string) => {
      const v = value ?? valueOf(field);
      // Read off the customer's own document: confirmed (green).
      if (v.trim() && readFrom(field, v)) return "success";
      return statusFor(field, v, seedOf(field), otherPerson && isPersonal(field));
    },
    [valueOf, seedOf, otherPerson, isPersonal, readFrom],
  );

  const set = useCallback((patch: Record<string, string>) => setCheckout({ ...checkout, ...patch }), [checkout, setCheckout]);

  // On: clear the Billing fields for someone else's details. Off: drop the
  // overrides so the user's own details come back.
  const setOtherPerson = useCallback(
    (on: boolean) => {
      const next = { ...checkout };
      for (const f of wc && path ? wc.byPath[path].primary.fields : content.steps.billing.fields) {
        if (f.keepForOtherPerson) continue;
        if (on) next[f.key] = "";
        else delete next[f.key];
      }
      if (on) next[OTHER_PERSON_KEY] = "1";
      else delete next[OTHER_PERSON_KEY];
      setCheckout(next);
    },
    [checkout, content, setCheckout, wc, path, withFile],
  );

  // The place follows the pincode unless the user picked a different one:
  // fill it only when it's empty or still matches the old pincode's place.
  const patchFor = useCallback(
    (key: string, value: string, current: (key: string) => string) => {
      const patch: Record<string, string> = { [key]: value };
      // WC: a new parent clears its dependent selects (state → city → pincode).
      if (wc && path) {
        // A new document type clears its number and scans too.
        const clear = (parent: string) => {
          for (const f of wcAll.values()) {
            if (f.dependsOn?.key !== parent && f.clearsWith !== parent) continue;
            patch[f.key] = "";
            clear(f.key);
          }
          for (const s of WC_STEPS) for (const u of wc.byPath[path][s].uploads ?? []) if (u.clearsWith === parent) patch[u.key] = "";
        };
        if (value !== current(key)) clear(key);
        // A known risk pincode fills its state and city.
        const place = key === "riskPincode" && wc.options.riskPinPlaces?.[value];
        if (place) [patch.riskState, patch.riskCity] = place;
        // An ID's front, once uploaded, is read: it fills the locked number.
        const read = key === "docFront" && value && wc.options.docNumbers?.[current("docType")]?.[0];
        if (read) patch.docNumber = read;
        // The GST certificate, once uploaded, is read: it fills the GSTIN.
        if (key === "gstCertificate" && value) patch.gstin = onFile?.values.gstin ?? wc.options.gstin?.read?.[0] ?? "";
      }
      // A new document (GST certificate or PAN card, not the MCA's own copy)
      // is read: it fills in everything it can, each field marked with the
      // upload it came from. Removing a document leaves what was read.
      if (content.steps.kyc.uploads.some((u) => u.key === key)) {
        if (value && value !== fetched[key]) {
          for (const [field, read] of Object.entries(ocr)) {
            patch[field] = read;
            patch[ocrKey(field)] = key;
          }
        }
        return patch;
      }
      if (key !== "pincode" || (wc && !wcAll.has("place"))) return patch;
      const next = placeForPincode(value, content.pincodePlaces);
      const place = current("place");
      if (next && (!place || place === placeForPincode(current("pincode"), content.pincodePlaces))) patch.place = next;
      return patch;
    },
    [content, fetched, ocr, wc, path, wcAll, onFile],
  );

  // A step's uploads: WC's visible ones for its KYC, else D&O's KYC.
  const uploadsOf = useCallback(
    (step: CheckoutPart) => (wc && isWcStep(step) ? (wcStep(step)?.uploads ?? []) : content.steps.kyc.uploads),
    [wc, wcStep, content],
  );

  // Verification also needs the broker mandate ticked, in the cases that
  // show it (all three).
  const needsMandate = useCallback(
    (step: CheckoutPart) => step === "verification" && !!content.steps.verification.mandate?.cases.includes(caseId),
    [content, caseId],
  );

  const isComplete = useCallback(
    (step: CheckoutPart) => {
      const fieldsOk = fieldsFor(step).every((f) => !f.mandatory || (valueOf(f).trim() && !errorOf(f)));
      const uploadsOk = (step !== "kyc" && step !== "verification") || uploadsOf(step).every((u) => !!get(u.key));
      const mandateOk = !needsMandate(step) || !!get(MANDATE_KEY);
      return fieldsOk && uploadsOk && mandateOk;
    },
    [fieldsFor, valueOf, errorOf, uploadsOf, get, needsMandate],
  );

  const progressOf = useCallback(
    (step: CheckoutPart) => {
      const fields = fieldsFor(step).filter((f) => f.mandatory);
      const uploads = step === "kyc" || step === "verification" ? uploadsOf(step) : [];
      const mandate = needsMandate(step) ? 1 : 0;
      const done =
        fields.filter((f) => valueOf(f).trim() && !errorOf(f)).length + uploads.filter((u) => !!get(u.key)).length + (mandate && get(MANDATE_KEY) ? 1 : 0);
      return { done, total: fields.length + uploads.length + mandate };
    },
    [fieldsFor, uploadsOf, valueOf, errorOf, get, needsMandate],
  );

  const isFetched = useCallback(
    (key: string, value?: string) => !!fetched[key] && (value ?? get(key)) === fetched[key],
    [fetched, get],
  );

  return useMemo(
    () => ({
      caseId,
      quote: selectedQuote ?? fallbackQuote,
      fieldsFor,
      path,
      wcStep,
      current,
      valueOf,
      statusOf,
      errorOf,
      get,
      set,
      patchFor,
      otherPerson,
      setOtherPerson,
      companyDomain,
      isComplete,
      progressOf,
      isFetched,
      readFrom,
      ocrKeys,
    }),
    [caseId, selectedQuote, fallbackQuote, fieldsFor, path, wcStep, current, valueOf, statusOf, errorOf, get, set, patchFor, otherPerson, setOtherPerson, companyDomain, isComplete, progressOf, isFetched, readFrom, ocrKeys],
  );
}
