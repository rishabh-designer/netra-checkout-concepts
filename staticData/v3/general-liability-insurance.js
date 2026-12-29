import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Commercial General Liability (CGL) Insurance?",
  description:
    "Commercial General Liability Insurance (CGL) provides broad coverage against various third-party risks associated with business operations. It covers third-party bodily injury, property damage, legal defense costs, and liabilities arising from business activities. ",
};

export const who_needs = {
  heading: "Who needs Commercial General Liability Insurance cover?",
  whoCard: [
    {
      id: "gC2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/HEALTH_HOSPITALITY.webp`,
      title: "HEALTH AND HOSPITALITY",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "gC3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ENGINEERING_UNITS.webp`,
      title: "ENGINEERING UNITS",
      annualTurnover: "₹0 Cr-₹800 Cr",
    },
    {
      id: "gC4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/RETAIL.webp`,
      title: "RETAILERS",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "gC5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ENERGY.webp`,
      title: "ENERGY",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "gC6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/WAREHOUSES.webp`,
      title: "WAREHOUSES",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "gC7",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TRADE.webp`,
      title: "TRADERS",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Commercial General Liability Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Legal Defense Costs",
      description: "Ensures your business can handle expensive legal fees.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Bodily Injury Claims",
      description:
        "Provides financial coverage for third-party injury expenses.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Property Damage Expenses",
      description: "Covers costs for damages to others' property.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Enhances Business Credibility",
      description: "Demonstrates your commitment to managing risks.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Risk Management",
      description: "Helps manage everyday business risks effectively.",
    },
  ],
};

export const useCases = {
  "Retail Stores": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/CGL/Retail_Stores.webp`,
    title: "For Retail Stores",
  },
  Restaurants: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/CGL/Restaurants.webp`,
    title: "For Restaurants",
  },
  "Construction Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/CGL/Construction_Companies.webp`,
    title: "For Construction Companies",
  },
  "Event Organizers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/CGL/Event_Organizers.webp`,
    title: "For Event Organizers",
  },
  "Tour Operators": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/CGL/Tour_Operators.webp`,
    title: "For Tour Operators",
  },
};

export const all_you_need_to_know = {
  heading:
    "What does Commercial General Liability Insurance<span> cover and exclude?</span>",
  coverages: [
    {
      title: "Bodily Injury Liability",
      description:
        "CGL Insurance covers legal costs and settlements if someone gets injured on your property or due to your business operations.",
    },
    {
      title: "Property Damage Liability",
      description:
        "Pays for damage your business causes to someone else's property.",
    },
    {
      title: "Medical Payments",
      description:
        "CGL Insurance covers medical costs for people injured on your premises, regardless of fault.",
    },
    {
      title: "Legal Defense Costs",
      description: "Pays for your legal defense in covered lawsuits.",
    },
    {
      title: "Personal and Advertising Injury",
      description:
        "Covers claims of libel, slander, or copyright infringement in your advertising.",
    },
    {
      title: "Products-Completed Operations",
      description:
        "Covers claims related to injury or damage caused by your products or completed services.",
    },
    {
      title: "Damage to Rented Property",
      description: "Covers damages to rented property if you cause a fire.",
    },
    {
      title: "Pollution Liability",
      description:
        "CGL Insurance covers third-party bodily injury and property damage due to pollution caused by a sudden and unintended event.",
    },
    {
      title: "Contractual Liability",
      description:
        "Covers liabilities you assume under a contract, subject to policy terms.",
    },
    {
      title: "Act of God Perils",
      description:
        "Covers third-party liability arising from natural disasters like earthquakes, floods, and tsunamis.",
    },
  ],
  exclusion: [
    {
      title: "Product Guarantee",
      description:
        "CGL Insurance excludes costs related to product guarantees, repairs, or replacements.",
    },
    {
      title: "Errors and Omissions",
      description: "Excludes losses from professional errors and omissions.",
    },
    {
      title: "Fraud and Dishonesty",
      description:
        "Excludes losses due to fraudulent or dishonest acts by the insured.",
    },
    {
      title: "Wear and Tear",
      description: "CGL Insurance excludes damages due to normal wear and tear.",
    },
    {
      title: "Intentional Acts",
      description: "Excludes damages caused intentionally by the insured.",
    },
    {
      title: "War and Terrorism",
      description: "Excludes damages due to acts of war or terrorism.",
    },
    {
      title: "Nuclear Risks",
      description: "Excludes damages from nuclear reactions or contamination.",
    },
    {
      title: "Pollution",
      description:
        "CGL Insurance excludes losses due to gradual pollution unless covered by endorsement.",
    },
    {
      title: "Pre-Existing Conditions",
      description: "Excludes damages existing before the policy start date.",
    },
    {
      title: "Consequential Losses",
      description:
        "CGL Insurance excludes indirect or consequential losses such as loss of profits.",
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Commercial General Liability Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "If a third party is injured on your business premises due to an accident.",
    },
    {
      text: "Your business operations cause damage to a third party’s property.",
    },
    { text: "If your business faces lawsuits related to covered claims." },
    {
      text: "A product your business manufactured or sold causes injury or damage.",
    },
  ],
};

// Adroit	Omori	Comsyn	Dieselship	Youzentech
export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Adroit@4x.webp`,
    width: "85",
    height: "20",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Omori@4x.webp`,
    width: "37",
    height: "36",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Comsyn@4x.webp`,
    width: "140",
    height: "16",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Dieselship@4x.webp`,
    width: "101",
    height: "16",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Youzentech@4x.webp`,
    width: "101",
    height: "14",
  },
];
