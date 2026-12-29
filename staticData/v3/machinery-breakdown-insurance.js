import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Machinery Breakdown Insurance?",
  description: "Machinery Breakdown Insurance covers the cost of repairing or replacing machinery and equipment that suffers sudden and accidental damage. It ensures businesses can quickly recover from equipment failures, minimizing downtime and financial loss."
};

export const who_needs = {
  heading: "Who needs Machinery Breakdown Insurance cover?",
  whoCard: [
    {
      id: "mBI1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/FMCG.webp`,
      title: "FMCG",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "mBI2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TEXTILE.webp`,
      title: "Textile",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "mBI3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/PLASTIC.webp`,
      title: "Plastics",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "mBI4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/INDUSTRIAL_BOILERS.webp`,
      title: "Industrial Boilers",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "mBI5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/AUTOMOTIVE.webp`,
      title: "Automotive",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "mBI6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CHEMICALS.webp`,
      title: "Chemicals",
      annualTurnover: "₹0 Cr-₹700 Cr",
    },
  ]
};

export const why_do_you_need = {
  heading: "Why do you need Machinery Breakdown Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Business Continuity",
      description: "Ensures operations continue smoothly by covering repair costs and minimising downtime."
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Cost Savings",
      description: "Reduces financial impact of sudden equipment failures, preserving capital for other business needs."
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Risk Management",
      description: "Protects against unpredictable machinery breakdowns, mitigating potential disruptions to production or services."
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Equipment Protection",
      description: "Safeguards investments in machinery and equipment from repair or replacement expenses due to breakdowns."
    },
    {
      icon: <RiskManagementIcon />,
      title: "Insurance Requirement",
      description: "Often required by lease agreements or lenders to protect financed or leased equipment assets."
    },
  ],
};

export const useCases = {
  "Manufacturing Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MBD/Manufacturing.webp`,
  },
  "Construction Firms": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MBD/Construction.webp`,
  },
  "Hospitals & Healthcare Facilities": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MBD/Healthcare.webp`,
  },
  "Food Processing Plants": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MBD/Food.webp`,
  },
  "Transportation and Logistics Providers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MBD/Transportation.webp`,
  },
};

export const all_you_need_to_know = {
  coverages: [
    {
      title: "Repair Costs",
      description: "Covers expenses for repairing machinery damaged by sudden and accidental breakdowns, including parts and labor costs."
    },
    {
      title: "Replacement Costs",
      description: "Pays for replacing machinery that cannot be repaired due to breakdowns covered under the policy terms."
    },
    {
      title: "Temporary Hire Costs",
      description: "Reimburses expenses for hiring substitute machinery while the insured equipment is undergoing repair or replacement."
    },
    {
      title: "Business Interruption",
      description: "Provides coverage for loss of income and extra expenses incurred due to machinery breakdowns affecting business operations."
    },
    {
      title: "Spoilage",
      description: "Covers financial losses caused by perishable goods spoilage due to machinery breakdowns in food processing or storage facilities."
    },
    {
      title: "Professional Fees",
      description: "Includes fees for professional services required to assess and rectify machinery breakdowns, such as engineering consultations."
    },
    {
      title: "Contingent Damage",
      description: "Covers damage to other machinery or property resulting from the breakdown of insured equipment."
    },
    {
      title: "Express Freight",
      description: "Covers additional costs for expedited transportation of replacement parts to minimise downtime during machinery repairs."
    },
    {
      title: "Accidental Damage",
      description: "Covers accidental physical damage to machinery that occurs during operation or maintenance activities."
    },
    {
      title: "Operational Testing",
      description: "Covers expenses for testing and commissioning repaired or replaced machinery to ensure proper functioning."
    },
  ],
  exclusion: [
    {
      title: "Gradual Wear and Tear",
      description: "Excludes coverage for deterioration or wear and tear of machinery over time without sudden and accidental damage."
    },
    {
      title: "Improper Maintenance",
      description: "Damage caused by inadequate maintenance or neglect of machinery upkeep is typically excluded from coverage."
    },
    {
      title: "Manufacturer’s Defects",
      description: "Excludes losses resulting from inherent defects or faulty design of machinery, unless specifically covered."
    },
    {
      title: "Consequential Loss",
      description: "Excludes financial losses resulting from machinery breakdowns, such as loss of market or goodwill."
    },
    {
      title: "Losses Not Reported Promptly",
      description: "Excludes coverage if the insured fails to report machinery breakdowns promptly according to policy requirements."
    },
    {
      title: "Use Beyond Design Limits",
      description: "Excludes damage caused by operating machinery beyond its specified design or operational limits."
    },
    {
      title: "Nuclear Risks",
      description: "Damage caused by nuclear reactions, radiation, or radioactive contamination is typically excluded from coverage."
    },
    {
      title: "Unauthorized Modifications",
      description: "Excludes losses caused by alterations or modifications to machinery made without manufacturer or insurer approval."
    },
    {
      title: "War and Terrorism",
      description: "Excludes losses caused by war, acts of terrorism, civil commotion, or military actions."
    },
    {
      title: "Cyber Attacks",
      description: "Damage or losses caused by cyber attacks or hacking incidents affecting machinery operations are generally excluded."
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Machinery Breakdown Insurance can be registered in the below circumstances:",
  list: [
    { text: "Machinery suffers sudden and accidental breakdowns" },
    { text: "Necessary repair or replacement of machinery" },
    { text: "Breakdowns lead to business interruption" },
    { text: "Incur additional costs for hiring substitute machinery" },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Kriti@4x.webp`,
    width: "70",
    height: "32",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/ManIndustires@4x.webp`,
    width: "108",
    height: "24",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/MittalSoyaProteins@4x.webp`,
    width: "99",
    height: "32",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Comsyn@4x.webp`,
    width: "140",
    height: "16",
  },
];

export const blogList = [
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/109.jpg",
    title: "What is a Machinery Breakdown Insurance Policy (MBD Policy)? What is Included in it?",
    description: "Are you looking for an ideal cover for all types of plants and machinery? Often you are worried about the unexpected breakdown of your machinery? Then go for machinery breakdown insurance because it covers the cost of repairs and replacements caused by unforeseen physical damage. It even covers damage to the insured machinery whether it is in use or at rest.",
    date: "A year ago",
    readTime: "8 min read",
    url: "https://www.bimakavach.com/blog/what-is-a-machinery-breakdown-insurance-policy-what-is-included-in-it",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/11/92.jpg",
    title: "72-Hour Clause in Fire Insurance: What You Need to Know",
    description: "",
    date: "8 months ago",
    readTime: "4 min read",
    url: "https://bimakavach.com/blog/72-hour-clause-in-fire-insurance-what-you-need-to-know/",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/130.jpg",
    title: "What is Machinery Loss of Profit? What is Included and Not Included in it?",
    description: "",
    date: "A year ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/what-is-machinery-loss-of-profit-what-is-included-in-it",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/02/109-1.jpg",
    title: "Physical Damage to Machinery Insurance: What You Need to Know",
    description: "",
    date: "7 months ago",
    readTime: "6 min read",
    url: "https://www.bimakavach.com/blog/physical-damage-to-machinery-insurance-what-you-need-to-know",
  },
];

