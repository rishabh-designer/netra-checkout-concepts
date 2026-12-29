import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Commercial Crime Insurance?",
  description:
    "Commercial Crime Insurance, also known as Employee Dishonesty Insurance, protects businesses from financial losses due to fraudulent acts committed by employees, such as theft, embezzlement, and forgery. It provides coverage for money, securities, and other property.",
};

export const who_needs = {
  heading: "Who needs Commercial Crime Insurance cover?",
  whoCard: [
    {
      id: "cR1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/BFSI.webp`,
      title: "BFSI",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "cR2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/WAREHOUSES.webp`,
      title: "Warehouses",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "cR3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SOFTWARE_SERVICE.webp`,
      title: "SaaS",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "cR4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "cR5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/E-COMMERCE.webp`,
      title: "Ecommerce",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Commercial Crime Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Covers employee theft losses",
      description: "Provides financial protection against theft by employees.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Protects against fraud",
      description:
        "Shields your business from various types of fraud and embezzlement.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Covers forgery and alteration",
      description: "Protects against losses from forged checks or documents.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Enhances financial security",
      description:
        "Ensures your business remains stable despite internal risks.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Essential for comprehensive risk management",
      description:
        "Helps manage risks related to employee dishonesty effectively.",
    },
  ],
};

export const useCases = {
  "Retail Stores": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Retail.webp`,
  },
  "Restaurants and Cafes": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Restaurants.webp`,
  },
  "Construction Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Construction.webp`,
  },
  "Non-Profit Organizations": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Non-Profit.webp`,
  },
  "Tech Startups": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Tech.webp`,
  },
  "Financial Institutions": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Financial.webp`,
  },
  "Manufacturing Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Manufacturing.webp`,
  },
  "Healthcare Providers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Healthcare.webp`,
  },
  "Educational Institutions": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Educational.webp`,
  },
  "Professional Service Firms": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Crime/Professional.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Commercial Crime Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Employee Theft",
      description:
        "Protects against loss of money, securities, or property due to employee theft.",
    },
    {
      title: "Forgery and Alteration",
      description:
        "Commercial Crime Insurance covers losses from forgery or alteration of checks, drafts, or promissory notes.",
    },
    {
      title: "Fraudulent Transfer",
      description:
        "Protects against unauthorized electronic funds transfer by employees.",
    },
    {
      title: "Computer Fraud",
      description:
        "Commercial Crime Insurance covers losses from fraudulent activities involving computers.",
    },
    {
      title: "Funds Transfer Fraud",
      description:
        "Protects against loss due to fraudulent instructions for fund transfers.",
    },
    {
      title: "Credit Card Fraud",
      description: "Commercial Crime Insurance covers losses from employee misuse of credit cards.",
    },
    {
      title: "Inventory Theft",
      description: "Protects against theft of inventory by employees.",
    },
    {
      title: "Counterfeit Currency Fraud Coverage",
      description: "Commercial Crime Insurance covers losses from acceptance of counterfeit money.",
    },
    {
      title: "Client Property",
      description: "Protects client property in your care from employee theft.",
    },
    {
      title: "Extortion",
      description: "Commercial Crime Insurance covers losses from employee involvement in extortion.",
    },
  ],
  exclusion: [
    {
      title: "Prior Knowledge of Theft",
      description:
        "Claims are excluded if the employer was aware of the employee's dishonest acts beforehand.",
    },
    {
      title: "Employee Acts in Collusion",
      description:
        "Losses involving collusion with external parties may be excluded with Commercial Crime Insurance.",
    },
    {
      title: "Inventory Shortages",
      description:
        "General inventory shortages without proof of theft are excluded.",
    },
    {
      title: "Government Seizure",
      description:
        "Losses from government seizure or destruction of property are excluded.",
    },
    {
      title: "Vandalism",
      description: "Damage due to vandalism by employees is not covered under Commercial Crime Insurance.",
    },
    {
      title: "Wage Claims",
      description: "Employee claims for unpaid wages are excluded.",
    },
    {
      title: "Losses Outside Coverage Period",
      description: "Losses occurring outside the policy period are excluded with Commercial Crime Insurance.",
    },
    {
      title: "Indirect Losses",
      description:
        "Indirect losses, such as loss of potential income, are not covered.",
    },
    {
      title: "Confiscation by Authorities",
      description: "Property confiscated by authorities is not covered under Commercial Crime Insurance.",
    },
    {
      title: "War Risks",
      description: "Losses due to acts of war or terrorism are excluded.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Commercial Crime Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "If an employee steals money, property, or securities from your business through dishonest acts.",
    },
    {
      text: "Forgery or alterations in checks, drafts, or other financial documents.",
    },
    { text: "If there are unauthorised electronic funds transfers." },
    { text: "If your business falls victim to social engineering fraud." },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Codersbrain@4x.webp`,
    width: "131",
    height: "32",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Edvance@4x.webp`,
    width: "96",
    height: "32",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Clevertap@4x.webp`,
    width: "87",
    height: "32",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Platos@4x.webp`,
    width: "112",
    height: "24",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Pagarbook@4x.webp`,
    width: "112",
    height: "32",
  },
];