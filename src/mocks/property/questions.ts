import { PROPERTY_TYPES } from "@/mocks/fire/options";
import type { EngineeringStep } from "@/mocks/engineering/questions";
import type { QuoteModalField } from "@/types/productPage";
import type { PropertyId } from "./products";

/** Each Property product's steps after Profile: the live flow's questions
 *  (Context/live-onboarding/). Office Package and Marine ask none. */

const WORDS = { template: "Rupees {amount}", crore: "Crore", lakh: "Lakh", thousand: "Thousand" };

/** The live dropdown's full length isn't known; 1 to 12 months for now. */
const INDEMNITY_MONTHS = Array.from({ length: 12 }, (_, i) => (i ? `${i + 1} Months` : "1 Month"));

const amount = (key: string, label: string, mandatory = true): QuoteModalField => ({
  key, label, mandatory, control: "text", value: "", prefix: "₹", placeholder: "Amount in Rupees",
  inputMode: "numeric", maxLength: 13, amountWords: WORDS, status: "empty",
});

const yesNo = (key: string, label: string, declared = false): QuoteModalField => ({
  key, label, mandatory: true, control: "toggle", value: "", options: ["Yes", "No"], declared, status: "empty",
});

const when = (key: string, equals: string, fields: QuoteModalField[]) => fields.map((f) => ({ ...f, showIf: { key, equals } }));

const indemnity: QuoteModalField = {
  key: "indemnity", label: "Indemnity Period", mandatory: true, control: "select", value: "", options: INDEMNITY_MONTHS,
  placeholder: "Select the Period", search: { placeholder: "Search by Keyword", empty: "No Matches" }, status: "empty",
  infoTooltip: "The longest time you'd need to get the business back to normal after damage",
};

const grossProfit: QuoteModalField = {
  ...amount("grossProfit", "Annual Gross Profit of Your Business"),
  infoTooltip: "Net profit plus standing charges, or sales minus variable expenses",
};

const machinery = [
  amount("machineryValue", "Plant and Machinery Value"),
  yesNo("customDuty", "Add Custom Duty Cover?"),
  yesNo("airFreight", "Add Air Freight Cover?"),
];

/** Asked only when there's no Fire policy to work from. */
const PROPERTY_DETAILS: QuoteModalField[] = [
  { key: "pincode", label: "Pincode", mandatory: true, control: "text", value: "", placeholder: "Enter Pincode", inputMode: "numeric", digitsOnly: true, maxLength: 6, validate: "pincode", status: "empty" },
  {
    key: "buildingType", label: "Building Type", mandatory: true, control: "select", value: "", options: PROPERTY_TYPES,
    placeholder: "Search Your Building Type", search: { placeholder: "Search by Keyword", empty: "No Matching Building Type" }, status: "empty",
  },
  amount("buildingValue", "Building Value"),
  amount("plantValue", "Plant and Machinery Value", false),
  amount("electronicsValue", "Electronic Equipment", false),
  amount("portableValue", "Portable Electronic Equipment", false),
  amount("furnitureValue", "Furniture, Fixtures and Fittings", false),
  amount("rawStock", "Raw Material Value", false),
  amount("processStock", "Stock In-Process Value", false),
  amount("finishedStock", "Finished Goods Value", false),
  amount("openStock", "Stock in Open Value", false),
  amount("otherStock", "Any Other Stock Value", false),
];

const select = (key: string, label: string, options: string[], placeholder: string): QuoteModalField => ({
  key, label, mandatory: true, control: "select", value: "", options, placeholder,
  search: { placeholder: "Search by Keyword", empty: "No Matches" }, status: "empty",
});

/** The live coverage list runs past ₹5 Cr; only these were seen. */
const COVERAGE = ["₹25 Lakh", "₹50 Lakh", "₹1 Cr", "₹2 Cr", "₹3 Cr", "₹4 Cr", "₹5 Cr"];
const TURNOVER = ["Up to ₹1 Cr", "₹1 Cr to ₹5 Cr", "₹5 Cr to ₹50 Cr", "₹50 Cr to ₹250 Cr", "₹250 Cr to ₹500 Cr", "₹500 Cr to ₹700 Cr", "₹700 Cr and Above"];
const NATURE = ["One Person Company", "Private Limited Company (Pvt. Ltd.)", "Public Limited Company (PLC)", "Limited Liability Partnership (LLP)", "Sole Proprietorship"];

/** Product Liability and Crime ask the same things, over their own business types. */
const liabilitySteps = (policy: string, types: string[], demoType: string): EngineeringStep[] => [
  {
    label: "Business",
    fields: [
      { key: "businessType", label: "Type of Business", mandatory: true, control: "chips", value: "", options: [...types, "Others"], status: "empty" },
      select("coverage", "How Much Coverage Do You Need?", COVERAGE, "Select the Coverage"),
      select("turnover", "Company's Annual Turnover", TURNOVER, "Select the Turnover"),
      select("nature", "Nature of Your Company", NATURE, "Select the Nature"),
    ],
    demo: { businessType: demoType, coverage: "₹25 Lakh", turnover: "Up to ₹1 Cr", nature: NATURE[1] },
  },
  { label: "Policy", fields: [yesNo("existingCover", policy)], demo: { existingCover: "No" } },
  { label: "Claims", fields: [yesNo("claims", "Any Claims or Incidents in the Last 5 Years?", true)], demo: {} },
];

export const PROPERTY_STEPS: Record<PropertyId, EngineeringStep[]> = {
  flop: [
    {
      label: "Policy",
      fields: [yesNo("firePolicy", "Do You Have an Existing Fire Policy?"), ...when("firePolicy", "No", PROPERTY_DETAILS)],
      demo: { firePolicy: "Yes" },
    },
    { label: "Cover", fields: [grossProfit, indemnity], demo: { grossProfit: "50,00,000", indemnity: "12 Months" } },
    {
      label: "Claims",
      fields: [yesNo("firstTime", "Buying This Policy for the First Time?"), yesNo("claims", "Any Fire Claims in the Last 3 Years?", true)],
      demo: { firstTime: "Yes" },
    },
  ],
  mbd: [
    { label: "Machinery", fields: machinery, demo: { machineryValue: "50,00,000", customDuty: "No", airFreight: "No" } },
    {
      label: "Claims",
      fields: [
        yesNo("mbdPolicy", "Do You Have an Existing Machinery Breakdown Policy?"),
        ...when("mbdPolicy", "Yes", [yesNo("claims", "Any Machinery Breakdown Claims in the Last 3 Years?", true)]),
      ],
      demo: { mbdPolicy: "No" },
    },
  ],
  mlop: [
    {
      label: "Policy",
      fields: [yesNo("mbdPolicy", "Do You Have an Existing Machinery Breakdown Policy?"), ...when("mbdPolicy", "No", machinery)],
      demo: { mbdPolicy: "Yes" },
    },
    {
      label: "Cover",
      fields: [grossProfit, indemnity, yesNo("imported", "Are Any of the Machines Covered Imported?")],
      demo: { grossProfit: "50,00,000", indemnity: "12 Months", imported: "No" },
    },
    {
      label: "Claims",
      fields: [
        yesNo("mlopPolicy", "Do You Have an Existing Machinery Loss of Profit Policy?"),
        ...when("mlopPolicy", "Yes", [yesNo("claims", "Any Machinery Breakdown Claims in the Last 3 Years?", true)]),
      ],
      demo: { mlopPolicy: "No" },
    },
  ],
  office: [],
  marine: [],
  pl: liabilitySteps("Do You Have an Existing Product Liability Policy?", ["FMCG/Food Processing", "Food Products", "Hotels/Hospitality", "HR Consulting and Staffing", "IT/ITes Services"], "Food Products"),
  crime: liabilitySteps("Do You Have an Existing Crime Policy?", ["Advertising and PR Agencies", "Design Firms", "Engineering Workshops", "Financial Services", "Professional/Consulting Services"], "Financial Services"),
};
