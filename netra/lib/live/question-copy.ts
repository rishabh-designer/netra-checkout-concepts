/* The design's words for the site's L1 questions, for display only: matched by the site's exact text, so the
   question, its options and its answers go to the site unchanged. Text not listed shows as the site writes it. */

/** Ignores case, curly quotes, extra spaces and the closing mark. */
const key = (text: string) =>
  text
    .replace(/[‘’]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s*[?.:]+$/, "")
    .toLowerCase();

const table = <T>(entries: Record<string, T>) => new Map(Object.entries(entries).map(([text, to]) => [key(text), to]));

const WORDS = table<string>({
  // Engineering
  "Your Risk Exposure is?": "Your Risk Exposure",
  "Total sum insured": "Total Sum Insured",
  "Machinery details": "Machinery Details",
  "Is it used on public road?": "Is It Used on a Public Road?",
  "Is your machinery RTO registered?": "Is Your Machinery RTO Registered?",
  "Construction project value": "Construction Project Value",
  "Total project value": "Total Project Value",
  "Total Plant & Machinary Value": "Total Plant & Machinery Value",
  "Less than 30 cr": "Less Than 30 Cr",
  "More than 30 cr": "More Than 30 Cr",
  // Property
  "Do you have an existing Fire policy in place?": "Do You Have an Existing Fire Policy?",
  "Do you have a Machinery breakdown policy in place?": "Do You Have an Existing Machinery Breakdown Policy?",
  "Do you have any existing Machinery Breakdown Policy?": "Do You Have an Existing Machinery Breakdown Policy?",
  "Do you have any existing Machinery Breakdown Loss of Profit Policy?": "Do You Have an Existing Machinery Loss of Profit Policy?",
  "Pin Code": "Pincode",
  "Plant & Machinery Value": "Plant and Machinery Value",
  "Plant and machinery value": "Plant and Machinery Value",
  "Portable electronic equipment": "Portable Electronic Equipment",
  "Furniture Fixtures & Fittings": "Furniture, Fixtures and Fittings",
  "Raw material value": "Raw Material Value",
  "Stock In-process value": "Stock In-Process Value",
  "Finished Goods value": "Finished Goods Value",
  "Stock in Open value": "Stock in Open Value",
  "Any other stocks value": "Any Other Stock Value",
  "Do you want to opt for Air Freight cover?": "Add Air Freight Cover?",
  "Do you want to opt for Custom Duty cover?": "Add Custom Duty Cover?",
  "What is the annual Gross Profit of your business?": "Annual Gross Profit of Your Business",
  "What is the Indemnity period you would like to opt for?": "Indemnity Period",
  "Any of the machines covered is imported?": "Are Any of the Machines Covered Imported?",
  "Buying poilicy for the first time?": "Buying This Policy for the First Time?",
  "Is there any Fire claims in last 3 Years?": "Any Fire Claims in the Last 3 Years?",
  // Liability
  "Company's Annual Turnover": "Company's Annual Turnover",
  "What Is the Nature of Your Company?": "Nature of Your Company",
  "Does Your Business Have an Existing Professional Indemnity Insurance Policy?": "Do You Have an Existing Professional Indemnity Policy?",
  "Does Your Business Have an Existing Commercial General Liability Policy?": "Do You Have an Existing Commercial General Liability Policy?",
  "Does Your Business Have an Existing Product Liabilty Policy?": "Do You Have an Existing Product Liability Policy?",
  "Does Your Business Have an Existing Crime Policy?": "Do You Have an Existing Crime Policy?",
  "Does Your Business Have an Existing Cyber Policy?": "Do You Have an Existing Cyber Policy?",
  "Name of Your Current Insurance Company": "Current Insurance Company",
  // Fire and Workmen's Compensation
  Contents: "Content",
  "The physical structure of your business including walls, roof & foundation": "The physical structure of your business including walls, roof and foundation",
  "Your office equipment, plant, machinery, furniture & fixtures within the building": "Your office equipment, plant, machinery, furniture and fixtures within the building",
  "All inventory - raw materials, unfinished & finished products": "All inventory - raw materials, unfinished and finished products",
  "Your workers' medical expenses will be not covered": "Your workers' medical expenses will not be covered",
});

/** A label, option or note in the design's words; the site's own text (trimmed) when the design has none. */
export function displayText(text: string): string {
  const trimmed = text.trim();
  return WORDS.get(key(trimmed)) ?? trimmed;
}

export interface FieldCopy {
  /** On a list too short to search, "Search …" reads "Select …". */
  placeholder?: string;
  /** What the list says when nothing matches; with one, the list always has its search. */
  empty?: string;
  tooltip?: string;
  /** A rupee amount the site sends without its ₹. */
  rupees?: true;
}

const PERIOD = { placeholder: "Select the Period" };

/** By the label as shown. */
const FIELDS = table<FieldCopy>({
  City: { placeholder: "Enter City" },
  Pincode: { placeholder: "Enter Pincode" },
  "Your Risk Exposure": { placeholder: "Select Your Risk Exposure" },
  Category: { placeholder: "Search Your Category" },
  "Projected Period": PERIOD,
  "Maintenance Period": PERIOD,
  "Total Sum Insured": { placeholder: "Select the Sum Insured" },
  "Policy Type": { placeholder: "Select a Policy Type" },
  "Machinery Details": { placeholder: "Search Your Machinery" },
  "Limit of Liability": { placeholder: "Select a Limit" },
  "Building Type": { placeholder: "Search Your Building Type", empty: "No Matching Building Type" },
  "Annual Gross Profit of Your Business": { rupees: true, tooltip: "Net profit plus standing charges, or sales minus variable expenses" },
  "Indemnity Period": { ...PERIOD, tooltip: "The longest time you'd need to get the business back to normal after damage" },
  "Type of Business": { placeholder: "Search Your Type of Business", empty: "No Matching Type of Business" },
  "Company Type": { placeholder: "Select Company Type" },
  "Company's Annual Turnover": { placeholder: "Select Annual Turnover", tooltip: "Total revenue in the last financial year" },
  "Nature of Your Company": { placeholder: "Select the Nature" },
  "Current Insurance Company": { placeholder: "Search Your Insurer" },
  "Sum Insured": { placeholder: "Select Your Sum Insured" },
  "How Much Coverage Do You Need?": { placeholder: "Select Your Coverage" },
  "Number of Workers": { placeholder: "Enter Number of Workers", tooltip: "Every worker this policy should cover" },
  "Monthly Salary of Workers": { tooltip: "What each worker earns in a month, on average" },
  "Medical Expenses Amount": { placeholder: "Select the Amount", tooltip: "The most the policy pays for one worker's medical bills" },
  "How Long Do You Need This Policy?": { placeholder: "Select Policy Period", tooltip: "How long the policy runs from its start date" },
  "Type of Property": { placeholder: "Search Your Type of Property", empty: "No Matching Type of Property", tooltip: "The type of building or office" },
  "Choose Your Building's District": { placeholder: "Search Your District", empty: "No Matching District", tooltip: "The district where your building is present" },
  "Pincode of Your Building": { placeholder: "Search Your Pincode", empty: "No Matching Pincode", tooltip: "The pincode where your building is present" },
  Building: { tooltip: "Cost of rebuilding the structure, excluding land" },
  Content: { tooltip: "Total value of office or shop contents for insurance coverage" },
  Stock: { tooltip: "Total value of stock for insurance coverage" },
});

/** The design's placeholder, empty line and tooltip for a field, by its label as shown (displayText). */
export const fieldCopy = (label: string | undefined): FieldCopy => (label && FIELDS.get(key(label))) || {};

/** The site's notes that the design moved behind the field's ⓘ (the Gross Profit and Indemnity Period tooltips above). */
const IN_TOOLTIP = [/^gross profit can be (arrived|calculated)/i, /^the indemnity period is the maximum/i];

/** Whether a question's note (the site's HTML) is already in the field's tooltip. */
export function noteInTooltip(html: string): boolean {
  const text = html.replace(/<[^>]*>|&nbsp;/g, " ").replace(/\s+/g, " ").trim();
  return IN_TOOLTIP.some((start) => start.test(text));
}
