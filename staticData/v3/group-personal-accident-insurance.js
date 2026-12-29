import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";

import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Group Personal Accident Insurance?",
  description:
    "Group Personal Accident Insurance (GPA) is a policy that offers financial protection to employees or members of an organisation in case of accidents. It covers accidental death, permanent or partial disability, and medical expenses, ensuring financial security and support.",
};

export const who_needs = {
  heading: "Who needs Group Personal Accident Insurance cover?",
  whoCard: [
    {
      id: "gPA1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TELECOM.webp`,
      title: "IT/ITES/Telecom",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "gPA2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "gPA3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/RETAIL.webp`,
      title: "Retailers",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "gPA4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/WAREHOUSES.webp`,
      title: "Warehouse",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "gPA5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ENGINEERING_UNITS.webp`,
      title: "Engineering Units",
      annualTurnover: "₹0 Cr-₹800 Cr",
    },
    {
      id: "gPA6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SERVICE.webp`,
      title: "Services",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Group Personal Accident Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Employee Security",
      description:
        "Ensures financial support for employees and their families in case of accidental injuries or death.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Business Stability",
      description:
        "Minimises financial impact on the business from employee accidents, ensuring operational continuity.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Enhanced Benefits",
      description:
        "Attracts and retains talent by offering comprehensive protection against accidents as part of employee benefits.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Legal Compliance",
      description:
        "Meets regulatory requirements for employee safety and welfare, reducing legal liabilities.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Cost-Effective Coverage",
      description:
        "Provides extensive accident coverage at lower group rates, benefiting both employers and employees.",
    },
  ],
};

export const useCases = {
  "Construction Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Construction.webp`,
  },
  "Healthcare Providers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Healthcare.webp`,
  },
  "Manufacturing Industries": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Manufacturing.webp`,
  },
  "Educational Institutions": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Educational.webp`,
  },
  "Transportation Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Transportation.webp`,
  },
  "Retail Businesses": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Retail.webp`,
  },
  "Hospitality Industry": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GPA/Hospitality.webp`,
  },
};

export const all_you_need_to_know = {
  heading:
    "What does Group Personal Accident Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Accidental Death Benefit",
      description:
        "Group Personal Accident Insurance provides a lump sum payment to the nominee in case of the insured’s accidental death.",
    },
    {
      title: "Permanent Total Disability",
      description:
        "Offers financial compensation if the insured suffers from permanent total disability due to an accident.",
    },
    {
      title: "Permanent partial disability",
      description:
        "Group Personal Accident Insurance pays a weekly benefit to the insured if they are temporarily unable to work due to an accident.",
    },
    {
      title: "Medical Expenses Reimbursement",
      description:
        "Reimburses medical costs incurred for treatment of injuries sustained in an accident.",
    },
    {
      title: "Transportation of Mortal Remains",
      description:
        "Covers expenses for transporting the insured’s mortal remains to their residence in case of accidental death.",
    },
    {
      title: "Funeral Expenses",
      description:
        "Group Personal Accident Insurance provides a lump sum amount to cover the funeral costs of the insured in case of accidental death.",
    },
    {
      title: "Ambulance Services",
      description:
        "Covers expenses related to emergency ambulance transportation to a medical facility.",
    },
  ],
  exclusion: [
    {
      title: "Self-Inflicted Injuries",
      description:
        "Excludes coverage for injuries or death resulting from intentional self-harm or attempted suicide.",
    },
    {
      title: "Under the Influence",
      description:
        "Group Personal Accident Insurance excludes coverage for accidents occurring while the insured is under the influence of alcohol or drugs.",
    },
    {
      title: "War and Terrorism",
      description:
        "Excludes coverage for accidents resulting from acts of war, terrorism, or civil unrest.",
    },
    {
      title: "Illegal Activities",
      description:
        "Group Personal Accident Insurance excludes coverage for injuries sustained while engaging in illegal or criminal activities.",
    },
    {
      title: "Nuclear Risks",
      description:
        "Does not cover injuries or deaths resulting from exposure to nuclear radiation or contamination.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Group Personal Accident Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "When an employee gets permanently and partially disabled at the workplace",
    },
    {
      text: "If an employee gets permanently and totally disabled at the workplace",
    },
    {
      text: "When an employee gets treated for injuries caused while working ",
    },
    { text: "If an employee accidentally dies at the workplace" },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Clevertap@4x.webp`,
    width: "87",
    height: "32",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Hackerearth@4x.webp`,
    width: "125",
    height: "24",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/FamApp@4x.webp`,
    width: "63",
    height: "24",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Hosteller@4x.webp`,
    width: "113",
    height: "24",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/EnercentByJio@4x.webp`,
    width: "92",
    height: "32",
  },
];

export const blogList = [
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/01/110.jpg",
    title: "Group Personal Accident Insurance: Coverage and Exclusions",
    description:
      "Group personal accident insurance has become increasingly popular in India due to the growing awareness of the risks associated with accidents. This type of insurance provides coverage to a group of individuals against accidental death, permanent or partial disability, and medical expenses resulting from an accident.",
    date: "7 months ago",
    readTime: "8 min read",
    url: "https://www.bimakavach.com/blog/group-personal-accident-insurance-coverage-and-exclusions",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/04/65.jpg",
    title: "Group Personal Accident Insurance Benefits: What You Need to Know",
    description: "",
    date: "7 months ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/group-personal-accident-insurance-benefits-what-you-need-to-know",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/01/38.jpg",
    title: "Workmen Compensation vs Group Personal Accident",
    description: "",
    date: "4 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/workmen-compensation-vs-group-personal-accident",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/01/38.jpg",
    title: "What is Group Health Insurance?",
    description: "",
    date: "7 months ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/what-is-group-health-insurance",
  },
];
