import { deepMerge, replaceExact, type ContentOverlay, type DeepPartial } from "@/lib/overlay";
import { WC_CASE_E_CUSTOMER } from "./caseECustomer";
import { productAssets } from "@/mocks/productAssets";
import type {
  CompareViewContent,
  FeatureItem,
  GoldGateContent,
  QuoteCardData,
  QuotePolicy,
  QuotesPageContent,
  RiskFitByInsurer,
} from "@/types/quotesPage";

/**
 * Workmen's Compensation over the D&O Quotes page (src/mocks/quotesPage.ts).
 * A function overlay: product wording is swapped by exact string, the
 * product's own sections (compare rows, policy details, chat replies) are
 * restated, and every quote gets a Workmen's Compensation policy. Hrefs are
 * already moved to /workmens-compensation-insurance before this applies.
 *
 * The policies and key lines mirror D&O's shape (same counts per insurer,
 * same titles shared where D&O shares them), so Coverage Match and the
 * layouts come out the same: Case A is Pepe Jeans (retail stores and
 * warehouses), Case B Sabyasachi (an LLP design house with karigars).
 */

/* ---- Territory & Jurisdiction, per the card's territory tag ---- */

const GOVERNING_LAW: FeatureItem = {
  title: "Governing Law",
  body: "The policy follows Indian law. If you ever disagree with the insurer, it's settled through arbitration in India.",
};

const WORLDWIDE_TERRITORY: FeatureItem[] = [
  { title: "Where You're Covered", body: "In India, and while your employees travel or are posted abroad for work, as long as local laws and sanctions allow it." },
  { title: "Where Claims Can Be Filed", body: "Before the Employees' Compensation Commissioner or an Indian court." },
  { title: "Long Postings Abroad", body: "Employees posted abroad for more than a few months are covered when you declare them at the start of the year." },
  GOVERNING_LAW,
];

const INDIA_TERRITORY: FeatureItem[] = [
  { title: "Where You're Covered", body: "Within India only. Injuries while working outside India aren't covered." },
  { title: "Where Claims Can Be Filed", body: "Before the Employees' Compensation Commissioner or an Indian court." },
  { title: "Work Abroad", body: "Employees travelling or posted abroad aren't covered. You can ask for wider cover at renewal." },
  GOVERNING_LAW,
];

/* ---- Compare view: the same rows for every quote, facts only ---- */

const COMPARE_SECTIONS: CompareViewContent["sections"] = [
  {
    key: "facts",
    tab: "covered",
    title: "Key Facts",
    tone: "info",
    rows: [
      { key: "premium", title: "Price", body: "The yearly price, GST included.", source: "premium" },
      // The cards' price-bar detail: the customer's Policy Period (in the
      // slot D&O gives the Sum Insured).
      { key: "sumInsured", title: "Policy Period", body: "How long the policy runs from its start date.", source: "sumInsured" },
      { key: "territory", title: "Territory", body: "Where your employees are covered while they work.", source: "territory" },
      { key: "top", title: "Top Coverages", body: "The coverages this quote leads with.", source: "top" },
      { key: "purchase", title: "How You Buy", body: "Whether the policy is issued online or after a check." },
      { key: "basis", title: "Cover Basis", body: "Occurrence: pays for injuries that happen while the policy is active, even if the claim comes in later." },
      { key: "reporting", title: "Time to Report", body: "How soon you need to tell the insurer about an injury." },
      { key: "wages", title: "Wage Check", body: "How your declared wages are checked and the price adjusted at year end." },
    ],
  },
  {
    key: "core",
    tab: "covered",
    title: "Core Protection",
    tone: "covered",
    rows: [
      { key: "act", title: "Compensation Under the Act", body: "What you owe an employee under the Employees' Compensation Act, 1923, for an injury at work." },
      { key: "death", title: "Death", body: "Compensation to the family if an employee dies from a work injury." },
      { key: "ptd", title: "Permanent Total Disablement", body: "Compensation when a work injury leaves an employee unable to do any work." },
      { key: "ppd", title: "Permanent Partial Disablement", body: "Compensation for a lasting injury, such as the loss of a finger or part of their sight." },
      { key: "ttd", title: "Temporary Disablement", body: "Half-monthly payments while an injured employee can't work." },
      { key: "disease", title: "Occupational Disease", body: "Illness caused by the job, as listed in the Act's schedule." },
      { key: "medical", title: "Medical Expenses", body: "Hospital and treatment bills for an injured employee." },
      { key: "legal", title: "Legal Costs", body: "Your lawyers' fees when a claim goes to the Commissioner or a court." },
      { key: "commonLaw", title: "Common Law Liability", body: "Claims an employee brings outside the Act, for example for negligence." },
      { key: "contractors", title: "Contractors' Workers", body: "Workers your contractors bring on site, when named in the policy." },
    ],
  },
  {
    key: "deductibles",
    tab: "covered",
    title: "Deductibles",
    tone: "info",
    rows: [
      { key: "compDed", title: "Compensation Claims", body: "What you pay per claim before the insurer pays compensation." },
      { key: "medDed", title: "Medical Expenses", body: "What you pay per claim towards medical bills." },
      { key: "legalDed", title: "Legal Costs", body: "What you pay per claim towards legal fees." },
      { key: "diseaseDed", title: "Occupational Disease", body: "What you pay per occupational disease claim." },
    ],
  },
  {
    key: "exclusions",
    tab: "excluded",
    title: "Exclusions",
    tone: "excluded",
    rows: [
      { key: "wilful", title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule or removing a safety guard." },
      { key: "intox", title: "Intoxication", body: "Injury while an employee was under the influence of alcohol or drugs." },
      { key: "selfHarm", title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
      { key: "short", title: "Short Disablement", body: "Injury that keeps an employee off work for 3 days or less." },
      { key: "contractorsX", title: "Unnamed Contractors' Workers", body: "Workers of contractors who aren't named in the policy." },
      { key: "war", title: "War & Nuclear", body: "Injury caused by war, invasion, nuclear material or radiation." },
      { key: "prior", title: "Earlier Injuries", body: "Injuries or illnesses that began before the cover started." },
      { key: "fines", title: "Penalties & Interest", body: "Penalties or interest for paying compensation late." },
    ],
  },
];

/* Wilful misconduct and intoxication don't excuse an employer under the Act
   when the injury causes death or permanent total disablement. */
const ACT_EXCLUSION = "Excluded, except death or total disablement";

/* ---- Policies: one per quote card, the same shape as D&O's ---- */

/* Case A's Personalised Quote: Pepe Jeans (retail stores, warehouses, a wide
   distributor network, fast outlet growth). */
const GOLD_A_POLICY: QuotePolicy = {
  top: ["Store & Warehouse Injuries", "Labour Inspection Support", "Medical Expenses Extension", "Legal Costs"],
  overview: [
    { title: "Built Around Your Business", body: "Tuned for a fast-growing retail brand with stores, warehouses and a wide distributor network, based on what we found about Pepe Jeans Innerfashion." },
    { title: "Who's Covered", body: "Every employee on your payroll across stores, warehouses and offices, plus staff who join during the year." },
    { title: "Claims Support", body: "A named claims lead at BimaKavach who stays with you from the first notice to the final settlement." },
    { title: "Growth Cover", body: "Staff at new outlets you open during the year are covered automatically, with no mid-term paperwork." },
  ],
  coverages: [
    { title: "Store & Warehouse Injuries", body: "Compensation for staff hurt at your stores and warehouses, including lifting, ladder and stock-room accidents." },
    { title: "Labour Inspection Support", body: "Legal help when a labour inspector or the police looks into an accident at one of your sites." },
    { title: "Medical Expenses Extension", body: "Pays an injured employee's hospital and treatment bills, on top of the compensation the Act sets." },
    { title: "Legal Costs", body: "Your lawyers' fees when a claim goes to the Commissioner or a court, paid as the bills come in." },
    { title: "Commuting Accidents", body: "Injuries on the way to or from work, where the law treats them as work injuries." },
    { title: "Contractors' Workers", body: "Loaders, housekeeping and security staff your contractors bring to your stores, when named in the policy." },
    { title: "Funeral Expenses", body: "Pays towards funeral costs if an employee dies from a work injury." },
    { title: "New Outlet Staff", body: "Staff at newly opened stores are covered from their first day and declared at the year-end wage check." },
  ],
  exclusions: [
    { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule. Death and total disablement are still covered." },
    { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs. Death and total disablement are still covered." },
    { title: "Known Injuries", body: "Injuries already reported before your cover starts." },
    { title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
    { title: "Undeclared Staff", body: "Staff whose wages weren't declared. Declare your festive-season staff to keep them covered." },
  ],
  compare: {
    purchase: "Buy online, issued instantly",
    basis: "Occurrence",
    reporting: "Within 7 days of the injury",
    wages: "Checked at year end",
    act: "As the Act sets",
    death: "As the Act sets",
    ptd: "As the Act sets",
    ppd: "As the Act sets",
    ttd: "As the Act sets",
    disease: "Covered",
    medical: "Up to ₹2 Lakh per employee",
    legal: "Up to ₹10 Lakh",
    commonLaw: "Up to 25% of the Sum Insured",
    contractors: "Covered when named",
    compDed: "Nil",
    medDed: "Nil",
    legalDed: "Nil",
    diseaseDed: "Nil",
    wilful: ACT_EXCLUSION,
    intox: ACT_EXCLUSION,
    selfHarm: "Excluded",
    short: "Excluded (3 days or less)",
    contractorsX: "Excluded unless named",
    war: "Excluded",
    prior: "Excluded, incl. injuries already reported",
    fines: "Excluded",
  },
};

/* Case B's Personalised Quote: Sabyasachi Calcutta LLP (a design house run as
   an LLP, with karigars in its workshops and records still being verified). */
const GOLD_B_POLICY: QuotePolicy = {
  top: ["Karigar & Artisan Cover", "Dye & Chemical Exposure", "Workshop Machinery Injuries", "Rehabilitation Costs"],
  overview: [
    { title: "Built Around Your Business", body: "Made for an LLP-run design house, where karigars and workshop staff do skilled, hands-on work every day." },
    { title: "Who's Covered", body: "Every employee and karigar on the LLP's payroll, in its studios, stores and workshops." },
    { title: "Pending Verification", body: "Your price is confirmed once we finish checking your records. The cover shown here is what you're offered." },
    { title: "Claims Support", body: "An expert talks you through the claim on a call before anything is filed." },
  ],
  coverages: [
    { title: "Karigar & Artisan Cover", body: "Covers the karigars on your payroll for injuries from embroidery, cutting and finishing work." },
    { title: "Dye & Chemical Exposure", body: "Illness from long exposure to dyes and chemicals in your workshops, treated as an occupational disease." },
    { title: "Workshop Machinery Injuries", body: "Compensation for injuries from sewing, cutting and pressing machines." },
    { title: "Rehabilitation Costs", body: "Physiotherapy and retraining so an injured employee can get back to work." },
    { title: "Seasonal Workers", body: "Extra hands hired for the wedding season are covered once declared." },
    { title: "Legal Costs", body: "Legal fees are paid as they come in, not at the end." },
    { title: "Medical Expenses Extension", body: "Pays an injured employee's hospital bills, on top of the compensation the Act sets." },
  ],
  exclusions: [
    { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule. Death and total disablement are still covered." },
    { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs. Death and total disablement are still covered." },
    { title: "Home-Based Artisans", body: "Karigars who work from their own homes, outside your workshops and control." },
    { title: "Partners Themselves", body: "Designated partners aren't employees, so their own injuries aren't covered." },
    { title: "Unnamed Sub-Contractors", body: "Workers of sub-contractors not named in the policy, such as outside dyeing units." },
  ],
  compare: {
    purchase: "Priced once your records are verified",
    basis: "Occurrence",
    reporting: "Within 7 days of the injury",
    wages: "Checked at year end",
    act: "As the Act sets",
    death: "As the Act sets",
    ptd: "As the Act sets",
    ppd: "As the Act sets",
    ttd: "As the Act sets",
    disease: "Covered, incl. dye and chemical exposure",
    medical: "Up to ₹1 Lakh per employee",
    legal: "Up to ₹5 Lakh",
    commonLaw: "Up to 10% of the Sum Insured",
    contractors: "Not included",
    compDed: "Nil",
    medDed: "₹2,500 per claim",
    legalDed: "Nil",
    diseaseDed: "Nil",
    wilful: ACT_EXCLUSION,
    intox: ACT_EXCLUSION,
    selfHarm: "Excluded",
    short: "Excluded (3 days or less)",
    contractorsX: "Excluded, incl. home-based artisans",
    war: "Excluded",
    prior: "Excluded",
    fines: "Excluded",
  },
};

const WILFUL: FeatureItem = { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule or removing a safety guard, unless it causes death or total disablement." };
const DEATH_AND_DISABLEMENT: FeatureItem = { title: "Death & Disablement", body: "The compensation the Act sets for death or permanent disablement at work." };
const OCCUPATIONAL_DISEASE: FeatureItem = { title: "Occupational Disease", body: "Illness caused by the job, as listed in the Act's schedule." };

/* The feed's insurers, keyed by name (shared across Cases A, B and C). */
const INSURER_POLICIES: Record<string, QuotePolicy> = {
  "Generali Central Insurance": {
    top: ["Overseas Travel Cover", "Occupational Disease", "Ambulance Charges", "Emergency Treatment"],
    overview: [
      { title: "Suited To", body: "Businesses whose staff travel or are posted abroad for work, with support wherever they are." },
      { title: "Buy Online", body: "Priced and issued online in minutes, with the policy document emailed on payment." },
      { title: "Occurrence Basis", body: "Pays for injuries that happen while the policy is active, even if the claim comes in later." },
      { title: "Easy Wage Check", body: "Your declared wages are checked once at year end, with a refund if you overestimated." },
    ],
    coverages: [
      { title: "Overseas Travel Cover", body: "Covers employees hurt while travelling or working abroad for you." },
      OCCUPATIONAL_DISEASE,
      { title: "Ambulance Charges", body: "Pays for the ambulance that takes an injured employee to hospital." },
      { title: "Emergency Treatment", body: "First treatment for a serious injury, paid before the claim is approved." },
      { title: "Repatriation Costs", body: "Brings an employee home after a serious injury abroad." },
      DEATH_AND_DISABLEMENT,
      { title: "Common Law Liability", body: "Claims an employee brings outside the Act, for example for negligence." },
      { title: "Funeral Expenses", body: "Pays towards funeral costs if an employee dies from a work injury." },
    ],
    exclusions: [
      WILFUL,
      { title: "Earlier Injuries", body: "Injuries or illnesses that began before the cover started." },
      { title: "War & Nuclear", body: "Injury caused by war, invasion, nuclear material or radiation." },
      { title: "Non-Employees", body: "Visitors, customers and anyone not on your payroll." },
      { title: "Penalties & Interest", body: "Penalties or interest for paying compensation late." },
    ],
    compare: {
      purchase: "Buy online, issued instantly",
      basis: "Occurrence",
      reporting: "Within 7 days of the injury",
      wages: "Checked at year end",
      act: "As the Act sets",
      death: "As the Act sets",
      ptd: "As the Act sets",
      ppd: "As the Act sets",
      ttd: "As the Act sets",
      disease: "Covered",
      medical: "Up to ₹1 Lakh per employee",
      legal: "Up to ₹5 Lakh",
      commonLaw: "Up to 25% of the Sum Insured",
      contractors: "Not included",
      compDed: "Nil",
      medDed: "₹5,000 per claim",
      legalDed: "Nil",
      diseaseDed: "Nil",
      wilful: ACT_EXCLUSION,
      intox: ACT_EXCLUSION,
      selfHarm: "Excluded",
      short: "Excluded (3 days or less)",
      contractorsX: "Excluded",
      war: "Excluded",
      prior: "Excluded",
      fines: "Excluded",
    },
  },
  "HDFC ERGO General Insurance": {
    top: ["Repetitive Strain Injury", "Hospital Bills Cover", "Return-to-Work Support"],
    overview: [
      { title: "Suited To", body: "Offices and service teams with lots of hiring, where commuting and desk-job injuries are the main risk." },
      { title: "Buy Online", body: "Priced and issued online, with cover starting the moment you pay." },
      { title: "Injury Helpline", body: "A helpline for your HR team on what to do when someone is hurt at work." },
    ],
    coverages: [
      { title: "Repetitive Strain Injury", body: "Covers wrist, back and neck strain from repeated work, treated as a work injury." },
      { title: "Hospital Bills Cover", body: "Pays hospital bills for an injured employee, up to a limit per person." },
      { title: "Return-to-Work Support", body: "Physiotherapy and a phased return plan after a long absence." },
      OCCUPATIONAL_DISEASE,
      DEATH_AND_DISABLEMENT,
      { title: "Temporary Disablement", body: "Half-monthly payments while an injured employee can't work." },
      { title: "Legal Costs", body: "Legal fees are paid as the bills come in." },
      { title: "New Joiners", body: "Employees who join mid-year are covered from their first day." },
      { title: "Funeral Expenses", body: "Pays towards funeral costs if an employee dies from a work injury." },
    ],
    exclusions: [
      WILFUL,
      { title: "Wage Arrears", body: "Salaries, provident fund or gratuity the company owes. Only compensation for the injury is covered." },
      { title: "Pre-Existing Conditions", body: "Illness an employee already had before joining, unless work made it worse." },
      { title: "Contractual Liability", body: "Amounts you agreed to pay under a contract, beyond what the Act sets." },
      { title: "Penalties & Interest", body: "Penalties or interest for paying compensation late." },
      { title: "Earlier Injuries", body: "Injuries already reported before the cover started." },
    ],
    compare: {
      purchase: "Buy online, issued instantly",
      basis: "Occurrence",
      reporting: "Within 7 days of the injury",
      wages: "Checked at year end",
      act: "As the Act sets",
      death: "As the Act sets",
      ptd: "As the Act sets",
      ppd: "As the Act sets",
      ttd: "As the Act sets",
      disease: "Covered",
      medical: "Up to ₹2 Lakh per employee",
      legal: "Up to ₹5 Lakh",
      commonLaw: "Not included",
      contractors: "Not included",
      compDed: "Nil",
      medDed: "Nil",
      legalDed: "₹10,000 per claim",
      diseaseDed: "Nil",
      wilful: ACT_EXCLUSION,
      intox: ACT_EXCLUSION,
      selfHarm: "Excluded",
      short: "Excluded (3 days or less)",
      contractorsX: "Excluded",
      war: "Excluded",
      prior: "Excluded",
      fines: "Excluded",
    },
  },
  "Royal Sundaram General Insurance": {
    top: ["Funeral Expenses", "Ambulance Charges", "Family Staff Cover"],
    overview: [
      { title: "Suited To", body: "Family-run and closely held businesses that want steady cover at a steady price." },
      { title: "Priced Online", body: "Your price is fixed online. An expert confirms the details before the policy is issued." },
      { title: "Loyalty Discount", body: "A discount on renewal if there are no claims during the year." },
    ],
    coverages: [
      { title: "Funeral Expenses", body: "Pays towards funeral costs if an employee dies from a work injury." },
      { title: "Ambulance Charges", body: "Pays for the ambulance that takes an injured employee to hospital." },
      { title: "Family Staff Cover", body: "Covers relatives on your payroll, as long as they're paid employees." },
      OCCUPATIONAL_DISEASE,
      DEATH_AND_DISABLEMENT,
      { title: "Emergency Treatment", body: "Urgent treatment before the insurer's written approval." },
      { title: "Temporary Disablement", body: "Half-monthly payments while an injured employee can't work." },
    ],
    exclusions: [
      WILFUL,
      { title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
      { title: "Alcohol & Drugs", body: "Any injury where alcohol or drugs were involved." },
      { title: "Short Disablement", body: "Injury that keeps an employee off work for 3 days or less." },
      { title: "Overseas Work", body: "Injuries while travelling or working outside India." },
    ],
    compare: {
      purchase: "Priced online, confirmed by an expert",
      basis: "Occurrence",
      reporting: "Within 3 days of the injury",
      wages: "Checked at year end",
      act: "As the Act sets",
      death: "As the Act sets",
      ptd: "As the Act sets",
      ppd: "As the Act sets",
      ttd: "As the Act sets",
      disease: "Covered",
      medical: "Up to ₹50,000 per employee",
      legal: "Up to ₹2 Lakh",
      commonLaw: "Not included",
      contractors: "Not included",
      compDed: "Nil",
      medDed: "₹5,000 per claim",
      legalDed: "₹10,000 per claim",
      diseaseDed: "Nil",
      wilful: ACT_EXCLUSION,
      intox: "Excluded, incl. any drink or drugs",
      selfHarm: "Excluded",
      short: "Excluded (3 days or less)",
      contractorsX: "Excluded",
      war: "Excluded",
      prior: "Excluded",
      fines: "Excluded",
    },
  },
  "Bajaj General Insurance": {
    top: ["Site Accident Cover", "Heavy Machinery Injuries", "Height Work Cover"],
    overview: [
      { title: "Suited To", body: "Construction and heavy-industry businesses where site accidents are the main risk." },
      { title: "Quote on Request", body: "Bajaj prices this cover after reviewing your payroll and sites. An expert will call you with the quote." },
      { title: "Occurrence Basis", body: "Pays for injuries that happen while the policy is active." },
    ],
    coverages: [
      { title: "Site Accident Cover", body: "Compensation for employees hurt on construction or project sites." },
      { title: "Heavy Machinery Injuries", body: "Injuries from cranes, forklifts and other heavy machines." },
      { title: "Height Work Cover", body: "Falls from scaffolding, roofs and ladders." },
      { title: "Principal Employer Liability", body: "Covers you when a contractor's worker claims from you as the principal employer under the Act." },
      DEATH_AND_DISABLEMENT,
      { title: "Labour Inspection Support", body: "Legal help when a labour inspector or the police looks into a site accident." },
      { title: "Legal Costs", body: "Legal fees are paid as they come in." },
      OCCUPATIONAL_DISEASE,
    ],
    exclusions: [
      WILFUL,
      { title: "Pre-Existing Conditions", body: "Illness an employee already had before joining, unless work made it worse." },
      { title: "Short Disablement", body: "Injury that keeps an employee off work for 3 days or less." },
      { title: "Earlier Injuries", body: "Injuries or illnesses that began before the cover started." },
      { title: "War & Nuclear", body: "Injury caused by war, invasion, nuclear material or radiation." },
    ],
  },
  "SBI General Insurance": {
    top: ["Occupational Disease", "Shift Work Cover", "Factory Accident Cover"],
    overview: [
      { title: "Suited To", body: "Factories and plants with machinery, chemicals and shift work." },
      { title: "Quote on Request", body: "SBI General prices this cover after a short risk review. An expert will call you with the quote." },
      { title: "Plant Visits", body: "An optional risk review visit to one of your sites, at no extra cost." },
    ],
    coverages: [
      OCCUPATIONAL_DISEASE,
      { title: "Shift Work Cover", body: "Covers night and rotating shifts, including the trip between shifts on company transport." },
      { title: "Factory Accident Cover", body: "Compensation for employees hurt on the factory floor or in a plant accident." },
      DEATH_AND_DISABLEMENT,
      { title: "Burns & Chemical Injuries", body: "Burns and injuries from chemicals, gas or hot materials at work." },
      { title: "Emergency Treatment", body: "First treatment for a serious injury, paid before the claim is approved." },
      { title: "Rehabilitation Costs", body: "Physiotherapy and retraining so an injured employee can get back to work." },
    ],
    exclusions: [
      WILFUL,
      { title: "Penalties & Interest", body: "Penalties or interest for paying compensation late." },
      { title: "War & Nuclear", body: "Injury caused by war, invasion, nuclear material or radiation." },
      { title: "Asbestos", body: "Illness linked to asbestos in any form." },
      { title: "Non-Employees", body: "Visitors and anyone not on your payroll." },
      { title: "Earlier Injuries", body: "Injuries or incidents known before the cover started." },
    ],
  },
  "ICICI Lombard General Insurance": {
    top: ["New Site Cover", "Principal Employer Liability", "Common Law Liability"],
    overview: [
      { title: "Suited To", body: "Growing businesses adding sites, staff or contractors through the year." },
      { title: "Quote on Request", body: "ICICI Lombard prices this cover after reviewing your payroll. An expert will call you with the quote." },
      { title: "Mid-Year Changes", body: "New sites and staff can be added during the year at short notice." },
    ],
    coverages: [
      { title: "New Site Cover", body: "Sites you open during the year are covered automatically, up to a wage limit." },
      { title: "Principal Employer Liability", body: "Covers you when a contractor's worker claims from you as the principal employer under the Act." },
      { title: "Common Law Liability", body: "Claims an employee brings outside the Act, for example for negligence." },
      OCCUPATIONAL_DISEASE,
      DEATH_AND_DISABLEMENT,
      { title: "Temporary Disablement", body: "Half-monthly payments while an injured employee can't work." },
      { title: "Legal Costs", body: "Legal fees are paid as they come in." },
      { title: "Funeral Expenses", body: "Pays towards funeral costs if an employee dies from a work injury." },
    ],
    exclusions: [
      WILFUL,
      { title: "Pre-Existing Conditions", body: "Illness an employee already had before joining, unless work made it worse." },
      { title: "Strikes & Riots", body: "Injury during a strike, riot or civil unrest the employee took part in." },
      { title: "Contractual Liability", body: "Amounts you agreed to pay under a contract, beyond what the Act sets." },
      { title: "Short Disablement", body: "Injury that keeps an employee off work for 3 days or less." },
    ],
  },
};

/* ---- Key lines each insurer meets, in its own wording ---- */

/* Case A, Pepe Jeans. Key lines: Store & Warehouse Injuries, Labour
   Inspection Support, Medical Expenses Extension, Legal Costs, Commuting
   Accidents, Contractors' Workers | Wilful Misconduct, Intoxication, Known
   Injuries, Self-Inflicted Injury, Undeclared Staff. */
const CASE_A: RiskFitByInsurer = {
  "Generali Central Insurance": {
    coverages: [
      { title: "Labour Inspection Support", body: "Legal help when a labour inspector or the police looks into an accident at a store or warehouse." },
      { title: "Medical Expenses Extension", body: "Pays hospital bills for an injured employee, up to ₹1 Lakh each." },
      { title: "Legal Costs", body: "Generali pays your lawyers' bills within 30 days of receiving them, before the case ends." },
      { title: "Contractors' Workers", body: "Covers loaders and housekeeping staff from contractors named in the policy." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule. Death and total disablement are still covered." },
      { title: "Intoxication", body: "Injury while drunk or on drugs at work. Death and total disablement are still covered." },
      { title: "Known Injuries", body: "Injuries you knew about before the cover started.", replaces: "Earlier Injuries" },
      { title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
    ],
  },
  "HDFC ERGO General Insurance": {
    coverages: [
      { title: "Labour Inspection Support", body: "Legal costs when a labour inspector or the police questions you about an accident." },
      { title: "Legal Costs", body: "Legal fees are paid as the bills come in." },
      { title: "Commuting Accidents", body: "Covers staff hurt on the way to or from their store or warehouse." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs, unless it causes death or total disablement." },
      { title: "Known Injuries", body: "Injuries or claims known before the cover started.", replaces: "Earlier Injuries" },
      { title: "Self-Inflicted Injury", body: "Any injury an employee meant to cause themselves." },
    ],
  },
  "Royal Sundaram General Insurance": {
    coverages: [
      { title: "Medical Expenses Extension", body: "Hospital and treatment bills for an injured employee, up to ₹50,000 each." },
      { title: "Legal Costs", body: "Legal costs are advanced on approval, with no wait for the case to close." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
      { title: "Intoxication", body: "Injury while drunk or on drugs at work. Death and total disablement are still covered.", replaces: "Alcohol & Drugs" },
      { title: "Known Injuries", body: "Any injury known to you before the policy began." },
    ],
  },
  "Bajaj General Insurance": {
    coverages: [
      { title: "Medical Expenses Extension", body: "Pays hospital bills for an injured employee, on top of the compensation the Act sets." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
    ],
  },
  "SBI General Insurance": {
    coverages: [
      { title: "Legal Costs", body: "Legal costs are reimbursed monthly while a claim is defended." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs. Death and total disablement are still covered." },
      { title: "Known Injuries", body: "Injuries or notices known before the cover started.", replaces: "Earlier Injuries" },
    ],
  },
  "ICICI Lombard General Insurance": {
    coverages: [
      { title: "Labour Inspection Support", body: "Legal help when a labour inspector looks into an accident at one of your sites." },
      { title: "Contractors' Workers", body: "Covers workers from contractors named in the policy, at your stores and warehouses." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Self-Inflicted Injury", body: "Injury an employee meant to cause themselves." },
      { title: "Known Injuries", body: "Injuries known before the policy started." },
    ],
  },
};

/* Case B, Sabyasachi Calcutta LLP. Key lines: Karigar & Artisan Cover, Dye &
   Chemical Exposure, Workshop Machinery Injuries, Rehabilitation Costs,
   Seasonal Workers, Legal Costs | Wilful Misconduct, Intoxication,
   Home-Based Artisans, Partners Themselves, Unnamed Sub-Contractors. */
const CASE_B: RiskFitByInsurer = {
  "Generali Central Insurance": {
    coverages: [
      { title: "Dye & Chemical Exposure", body: "Illness from long exposure to dyes and chemicals, treated as an occupational disease." },
      { title: "Legal Costs", body: "Generali pays your lawyers' bills within 30 days of receiving them." },
      { title: "Rehabilitation Costs", body: "Physiotherapy and retraining after a serious workshop injury." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule. Death and total disablement are still covered." },
      { title: "Intoxication", body: "Injury while drunk or on drugs at work. Death and total disablement are still covered." },
      { title: "Partners Themselves", body: "Designated partners' own injuries, since they aren't employees." },
      { title: "Unnamed Sub-Contractors", body: "Workers of sub-contractors not named in the policy." },
    ],
  },
  "HDFC ERGO General Insurance": {
    coverages: [
      { title: "Karigar & Artisan Cover", body: "Covers the karigars on your payroll, word for word as your employees." },
      { title: "Rehabilitation Costs", body: "A phased return-to-work plan after a long absence." },
      { title: "Seasonal Workers", body: "Covers extra hands hired for the busy season once their wages are declared." },
      { title: "Legal Costs", body: "Legal fees are paid as the bills come in." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs, unless it causes death or total disablement." },
      { title: "Home-Based Artisans", body: "Karigars working from their own homes, outside your workshops." },
      { title: "Partners Themselves", body: "Injuries to partners of the LLP, who aren't employees." },
    ],
  },
  "Royal Sundaram General Insurance": {
    coverages: [
      { title: "Karigar & Artisan Cover", body: "Karigars on your payroll are covered as employees." },
      { title: "Legal Costs", body: "Legal costs are advanced on approval, with no wait for the case to close." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Partners Themselves", body: "Partners' own injuries, since they aren't on the payroll." },
      { title: "Unnamed Sub-Contractors", body: "Sub-contractors' workers who aren't named in the policy." },
    ],
  },
  "Bajaj General Insurance": {
    coverages: [
      { title: "Dye & Chemical Exposure", body: "Covers illness from dyes and chemicals used in your workshops." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs. Death and total disablement are still covered." },
      { title: "Partners Themselves", body: "Partners of the LLP, who aren't employees under the Act." },
      { title: "Unnamed Sub-Contractors", body: "Workers of sub-contractors outside the policy." },
    ],
  },
  "SBI General Insurance": {
    coverages: [
      { title: "Legal Costs", body: "Legal costs are reimbursed monthly while a claim is defended." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Intoxication", body: "Injury while drunk or on drugs at work. Death and total disablement are still covered." },
    ],
  },
  "ICICI Lombard General Insurance": {
    coverages: [
      { title: "Workshop Machinery Injuries", body: "Compensation for injuries from sewing, cutting and pressing machines." },
    ],
    exclusions: [
      { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule, unless it causes death or total disablement." },
      { title: "Home-Based Artisans", body: "Karigars who work from home, outside your control." },
      { title: "Unnamed Sub-Contractors", body: "Sub-contractors' workers that the policy doesn't name." },
    ],
  },
};

/* ---- Wording swapped wherever it appears (exact strings only) ---- */

const EXACT: Record<string, string> = {
  "Number of Directors & Officers": "Number of Employees",
  "Any pending claims against directors?": "Any pending injury claims from employees?",
  "Are there any pending claims against your directors?": "Are there any pending injury claims from your employees?",
  "Existing Directors & Officers Policy": "Existing Workmen's Compensation Policy",
};

/* The Gold gate's employee count: a payroll, not a board (and can run to
   thousands). */
const employeeCount = (drawer: GoldGateContent["drawer"]): GoldGateContent["drawer"] => ({
  ...drawer,
  fields: drawer.fields.map((f) =>
    f.key === "directorsCount" ? { ...f, value: f.value === undefined ? undefined : "48", maxLength: 5 } : f,
  ),
});

/* Every quote carries its insurer's Workmen's Compensation policy; priced
   quotes show its top coverages on the card, as on D&O. */
const withWcPolicy = (q: QuoteCardData): QuoteCardData => {
  const policy = INSURER_POLICIES[q.insurer];
  if (!q.policy || !policy) return q;
  return { ...q, policy, ...(q.coverages ? { coverages: policy.top } : {}) };
};
const withGoldPolicy = (q: QuoteCardData, policy: QuotePolicy): QuoteCardData => ({ ...q, policy, coverages: policy.top });

/* Product copy restated over the base (arrays are replaced whole). */
const PATCH: DeepPartial<QuotesPageContent> = {
  // No NetraBot: the header's default CTA (the skeleton behind the quote
  // form shows it) is Mail Quotes, as on the quotes page.
  header: { ctaLabel: "Mail Quotes" },
  chat: {
    replies: {
      worldwide: "{list} cover your employees in India and while they work abroad.",
      india: "{list} cover your employees while they work in India only.",
      needs:
        "For {company}{about}, Workmen's Compensation pays what the law says you owe an employee who's hurt or falls ill because of their work. At its core: compensation for death and disablement, occupational disease, and the legal costs of a claim. All {count} quotes are for {sum} of cover.",
      whatIsDo:
        "Workmen's Compensation insurance pays the compensation you owe under the Employees' Compensation Act, 1923, when an employee is injured, falls ill or dies because of their work. It can also cover medical bills and legal costs.",
      // Names a "what is this insurance?" question can use.
      whatIsTerms: [
        "what is wc",
        "what's wc",
        "wc insurance",
        "workmen's compensation",
        "workmens compensation",
        "workmen compensation",
        "workers' compensation",
        "workers compensation",
        "employees' compensation",
        "employees compensation",
      ],
      claimsBasis: "All of these cover injuries that happen while the policy is active, even if the claim comes in later.",
    },
  },
  detailsPanel: {
    botIntro: {
      exchanges: [
        { q: "What does Workmen's Compensation insurance do?", a: "It pays what you owe an employee hurt at work." },
        { q: "Who does it protect?", a: "{company} and everyone on its payroll." },
        { q: "Which quotes can I buy today?", a: "{immediate} of your {count}, right here online." },
        { q: "What's the lowest price?", a: "{cheapest} a year." },
        { q: "Can you compare two for me?", a: "Yes. Tick Add to Compare on any two." },
      ],
    },
  },
  feed: {
    // WC's checkout starts on Primary Details, after the buy popup.
    checkoutHref: "/workmens-compensation-insurance/checkout/primary",
    buyDetails: {
      title: "Just a Few More Details",
      closeLabel: "Close",
      soleProprietor: { label: "Are You a Sole Proprietor?", options: ["Yes", "No"] },
      gstCertificate: { label: "Do You Have a GST Registration Certificate?", options: ["Yes", "No"] },
      continueLabel: "Continue",
    },
    availableLabel: "{count} Workmen's Compensation Insurance Quotes",
    // The price bar shows the Policy Period (features.cardMeta) in place of
    // the Sum Insured.
    sumInsuredLabel: "Policy Period",
    breadcrumb: [
      { label: "HOME", href: "/workmens-compensation-insurance" },
      { label: "WORKMEN'S COMPENSATION INSURANCE", href: "/workmens-compensation-insurance" },
      { label: "LIVE QUOTES" },
    ],
    cardTips: {
      territory: {
        worldwide: "Covers your employees in India and while they work abroad",
        india: "Covers your employees while they work in India only",
      },
    },
    compareView: { sections: COMPARE_SECTIONS },
    riskFitByCase: { A: CASE_A, B: CASE_B },
    featuresDrawer: {
      productName: "Workmen's Compensation\nInsurance",
      territoryItems: { worldwide: WORLDWIDE_TERRITORY, india: INDIA_TERRITORY },
      tabs: [
        {
          key: "overview",
          label: "Overview",
          tone: "info",
          items: [
            { title: "Who's Covered", body: "Every employee on your payroll, declared by role and wages, including those who join during the year once you declare them." },
            { title: "How Claims Work", body: "This policy covers injuries and work-related illness that happen while it's active, even if the claim comes in later." },
            { title: "Sum Insured", body: "Your Sum Insured is the most the policy will pay across all claims in a year, and that includes your legal costs. Each employee's compensation follows the amounts the Act sets." },
            { title: "How It's Priced", body: "Your price is worked out from the wages you declare and the kind of work your employees do. At year end, actual wages are checked and the price adjusted." },
            { title: "Reporting an Injury", body: "Tell the insurer about any injury at work as soon as you can. Late reporting can slow the claim down." },
          ],
        },
        {
          key: "coverages",
          label: "Coverages/Extensions",
          tone: "covered",
          items: [
            { title: "Compensation Under the Act", body: "What you owe an employee under the Employees' Compensation Act, 1923, for an injury at work." },
            { title: "Death", body: "Compensation to the employee's family if they die from a work injury." },
            { title: "Permanent Total Disablement", body: "Compensation when a work injury leaves an employee unable to do any work." },
            { title: "Permanent Partial Disablement", body: "Compensation for a lasting injury, such as the loss of a finger or part of their sight." },
            { title: "Temporary Disablement", body: "Half-monthly payments while an injured employee is off work and recovering." },
            { title: "Occupational Disease", body: "Illness caused by the job, such as lung disease from dust or hearing loss from noise, as listed in the Act's schedule." },
            { title: "Medical Expenses", body: "Hospital and treatment bills for an injured employee, up to the limit in your policy." },
            { title: "Legal Costs", body: "Your lawyers' fees when a claim goes to the Employees' Compensation Commissioner or a court." },
            { title: "Common Law Liability", body: "Claims an employee brings outside the Act, for example for negligence." },
            { title: "Contractors' Workers", body: "Workers your contractors bring on site, when they're named in the policy." },
          ],
        },
        {
          key: "exclusions",
          label: "Exclusions",
          tone: "excluded",
          items: [
            { title: "Wilful Misconduct", body: "Injury from wilfully breaking a safety rule or removing a safety guard. Death and total disablement are still covered." },
            { title: "Intoxication", body: "Injury while under the influence of alcohol or drugs. Death and total disablement are still covered." },
            { title: "Self-Inflicted Injury", body: "Injury an employee caused to themselves on purpose." },
            { title: "Short Disablement", body: "Injury that keeps an employee off work for 3 days or less." },
            { title: "Unnamed Contractors' Workers", body: "Workers of contractors who aren't named in the policy." },
            { title: "War & Nuclear", body: "Injury caused by war, invasion, nuclear material or radiation." },
          ],
        },
        {
          key: "deductibles",
          label: "Deductibles",
          tone: "info",
          items: [
            { title: "Compensation Claims", body: "Nil. The compensation the Act sets is paid in full." },
            { title: "Medical Expenses", body: "₹5,000 per claim, paid by you." },
            { title: "Legal Costs", body: "₹10,000 per claim, paid by you." },
            { title: "Occupational Disease", body: "Nil. Disease claims are paid in full." },
          ],
        },
        {
          key: "territory",
          label: "Territory & Jurisdiction",
          tone: "info",
          items: WORLDWIDE_TERRITORY,
        },
      ],
    },
  },
};

/* Your Details: the customer, then WC's onboarding answers (by flow key).
   The values are Case E's demo answers, shown until the flow has its own. */
const WC_DETAIL_ROWS: QuotesPageContent["detailsPanel"]["rows"] = [
  { label: "Full Name", value: "Raj Solanki", key: "fullName" },
  { label: "Phone Number", value: "9724158360", key: "phone", prefix: "+91" },
  { label: "Email Address", value: "rsenterprise@gmail.com", key: "email" },
  { label: "Type of Business", value: "Crane Drivers", key: "business" },
  { label: "Number of Workers", value: "10", key: "workers" },
  { label: "Monthly Salary of Workers", value: "15,000", key: "salary", unit: "₹" },
  { label: "Medical Expenses Coverage", value: "Yes", key: "medicalCover" },
  { label: "Medical Expenses Amount", value: "₹25,000", key: "medicalAmount", showIf: { key: "medicalCover", equals: "Yes" } },
  { label: "Policy Period", value: "12 Months", key: "policyPeriod" },
];

export const wcQuotesPageOverlay: ContentOverlay<QuotesPageContent> = (base) => {
  const named = deepMerge<QuotesPageContent>(replaceExact(base, { ...EXACT, ...WC_CASE_E_CUSTOMER, ...productAssets("wc") }), PATCH);
  const feed = named.feed;
  const gates = feed.goldGateByCase;
  // No NetraBot on Workmen's Compensation: an offline quote's Request a
  // Quote asks with the fields and the upload, not the chat.
  const requestDrawer = feed.quoteRequestDrawer && { ...employeeCount(feed.quoteRequestDrawer), chat: undefined };
  return {
    ...named,
    detailsPanel: { ...named.detailsPanel, rows: WC_DETAIL_ROWS },
    feed: {
      ...feed,
      quotes: feed.quotes.map(withWcPolicy),
      quotesByCase: feed.quotesByCase && {
        ...feed.quotesByCase,
        A: feed.quotesByCase.A?.map(withWcPolicy),
        B: feed.quotesByCase.B?.map(withWcPolicy),
      },
      goldQuote: withGoldPolicy(feed.goldQuote, GOLD_B_POLICY),
      goldQuoteByCase: feed.goldQuoteByCase && {
        ...feed.goldQuoteByCase,
        A: feed.goldQuoteByCase.A && withGoldPolicy(feed.goldQuoteByCase.A, GOLD_A_POLICY),
      },
      goldGateByCase: gates && {
        ...gates,
        B: gates.B && { ...gates.B, drawer: employeeCount(gates.B.drawer) },
      },
      quoteRequestDrawer: requestDrawer,
    },
  };
};
