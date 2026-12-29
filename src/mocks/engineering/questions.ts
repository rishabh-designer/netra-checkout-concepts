import { CAR_CATEGORIES, EAR_CATEGORIES, LIABILITY_LIMITS, MACHINERY, MAINTENANCE_MONTHS, POLICY_TYPES, PROJECT_MONTHS } from "./options";
import type { EngineeringId } from "./products";
import type { QuoteModalField } from "@/types/productPage";

/** Each Engineering product's steps after Profile: the live flow's questions. */
export interface EngineeringStep {
  label: string;
  fields: QuoteModalField[];
  /** The title-click demo fill, also what's on file for an existing customer. */
  demo: Record<string, string>;
}

const WORDS = { template: "Rupees {amount}", crore: "Crore", lakh: "Lakh", thousand: "Thousand" };

const select = (key: string, label: string, options: string[], placeholder: string): QuoteModalField => ({
  key, label, mandatory: true, control: "select", value: "", options, placeholder,
  search: { placeholder: "Search by Keyword", empty: "No Matches" }, status: "empty",
});

const choice = (key: string, label: string, options: string[], control: "toggle" | "chips" = "toggle"): QuoteModalField => ({
  key, label, mandatory: true, control, value: "", options, status: "empty",
});

/** An extra cover: switched on only if wanted, then it needs its amount. */
const extra = (key: string, label: string, body: string): QuoteModalField => ({
  key, label, control: "addon", value: "", prefix: "₹", placeholder: "Amount in Rupees", maxLength: 13,
  amountWords: WORDS, status: "empty",
  addon: { body, imageSrc: `/media/engineering/${key}.svg`, onKey: `${key}On`, amountLabel: "Sum Insured", optional: true },
});

const terrorism = extra("terrorism", "Terrorism", "Loss or damage caused by terrorism");
const liability: QuoteModalField = (() => {
  const card = extra("liability", "Third Party Liability", "Injury or damage to people outside the project");
  return {
    ...card, prefix: undefined, amountWords: undefined, maxLength: undefined, options: LIABILITY_LIMITS, placeholder: "Select a Limit",
    addon: { ...card.addon!, imageSrc: "/media/engineering/product-icon.svg", amountLabel: "Limit of Liability" },
  };
})();
terrorism.addon!.imageSrc = "/media/engineering/product-icon.svg";
const surrounding = extra("surrounding", "Surrounding Property", "Damage to property near the construction site");
const plant = extra("plant", "Plant & Machinery", "Equipment being used at the construction site");

const coverStep = (key: string, label: string, extras: QuoteModalField[]): EngineeringStep => ({
  label: "Cover",
  fields: [
    {
      key, label, mandatory: true, control: "text", value: "", prefix: "₹", placeholder: "Amount in Rupees",
      inputMode: "numeric", maxLength: 13, amountWords: WORDS, status: "empty",
    },
    terrorism, liability, ...extras,
  ],
  demo: { [key]: "1,00,00,000", terrorism: "1,00,00,000", terrorismOn: "1" },
});

export const ENGINEERING_STEPS: Record<EngineeringId, EngineeringStep[]> = {
  car: [
    {
      label: "Project",
      fields: [
        choice("exposure", "Your Risk Exposure", ["Less Than 30 Cr", "More Than 30 Cr"]),
        select("category", "Category", CAR_CATEGORIES, "Search Your Category"),
        select("period", "Projected Period", PROJECT_MONTHS, "Select the Period"),
      ],
      demo: { exposure: "Less Than 30 Cr", category: "Residential and Commercial Buildings", period: "12 Months" },
    },
    coverStep("projectValue", "Construction Project Value", [surrounding, plant]),
  ],
  ear: [
    {
      label: "Project",
      fields: [
        choice("exposure", "Your Risk Exposure", ["Less Than 15 Cr", "15 Cr to 50 Cr", "50 Cr and Above"], "chips"),
        select("category", "Category", EAR_CATEGORIES, "Search Your Category"),
        select("period", "Projected Period", PROJECT_MONTHS, "Select the Period"),
        select("maintenance", "Maintenance Period", MAINTENANCE_MONTHS, "Select the Period"),
      ],
      demo: { exposure: "Less Than 15 Cr", category: "Engineering Workshop", period: "12 Months", maintenance: "3 Months" },
    },
    coverStep("projectValue", "Total Project Value", [surrounding, plant]),
  ],
  cpm: [
    {
      label: "Location",
      fields: [
        { key: "city", label: "City", mandatory: true, control: "text", value: "", placeholder: "Enter City", status: "empty" },
        choice("sumBand", "Total Sum Insured", ["Less Than 2.5 Cr", "2.5 Cr to 5 Cr", "5 Cr and Above"], "chips"),
      ],
      demo: { city: "Bengaluru", sumBand: "Less Than 2.5 Cr" },
    },
    {
      label: "Machinery",
      fields: [
        select("policyType", "Policy Type", POLICY_TYPES, "Select a Policy Type"),
        choice("condition", "Plant and Machinery Type", ["New", "Old"]),
        select("machinery", "Machinery Details", MACHINERY, "Search Your Machinery"),
        choice("publicRoad", "Is It Used on a Public Road?", ["Yes", "No"]),
        choice("rto", "Is Your Machinery RTO Registered?", ["Yes", "No"]),
      ],
      demo: { policyType: "Specific Location", condition: "New", machinery: "Cranes above 10 tonnes capacity", publicRoad: "No", rto: "No" },
    },
    coverStep("machineryValue", "Total Plant & Machinery Value", [surrounding]),
  ],
};

export const engineeringFields = (id: EngineeringId) => ENGINEERING_STEPS[id].flatMap((s) => s.fields);
