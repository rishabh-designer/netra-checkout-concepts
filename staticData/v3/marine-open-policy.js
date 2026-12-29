import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Marine Open Policy? ",
  description:
    "Marine Open Policy is a comprehensive insurance plan that covers multiple shipments over a specified period, typically one year. It protects against many risks during transportation, including natural disasters, accidents, theft, and piracy. This policy benefits businesses involved in regular shipping, eliminating the need for separate policies for each shipment.",
};

export const who_needs = {
  heading: "Who needs Marine Open Policy Insurance cover?",
  whoCard: [
    {
      id: "mOP1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TRADE.webp`,
      title: "Traders",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
    {
      id: "mOP2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/FMCG.webp`,
      title: "FMCG",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "mOP3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "mOP4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/E-COMMERCE.webp`,
      title: "Ecommerce",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "mOP5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/EXPORTS.webp`,
      title: "Exporters",
      annualTurnover: "₹0 Cr-₹3,000 Cr",
    },
    {
      id: "mOP6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TEXTILE.webp`,
      title: "Textiles",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Marine Open Policy Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Comprehensive risk coverage",
      description:
        "Protects against diverse risks including natural disasters and theft.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Simplifies insurance management",
      description: "Eliminates the need for multiple policies.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Enhances business credibility",
      description: "Shows commitment to managing transit risks.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Ensures continuous protection",
      description: "Offers uninterrupted coverage for regular shipments.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Facilitates smooth international trade",
      description: "Complies with international shipping regulations.",
    },
  ],
};

export const useCases = {
  "International Trade": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MOP/International.webp`,
  },
  "Freight Forwarding": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MOP/Freight.webp`,
  },
  "Supply Chain Management": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MOP/Supply.webp`,
  },
  "Bulk Shipping": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MOP/Bulk.webp`,
  },
  "Import/Export Operations": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MOP/Import.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Marine Open Insurance Policy <span>cover and exclude?",
  coverages: [
    {
      title: "All Risk Coverage",
      description: `These policies are designed to offer extensive coverage against many risks, as detailed by the Institute Cargo Clauses (A) and the Indian Trade Clauses (A). The "All Risks" provision encompasses protection against physical damage or loss of the insured items caused by: collisions, transport vehicle overturns, piracy, fire, and mishandling-induced damage. This ensures a thorough safety net, capturing unforeseen and unplanned incidents.`,
    },
    {
      title: "War and SRCC Coverage",
      description:
        "Protects against risks related to war, strikes, riots, and civil commotion.",
    },
    {
      title: "Natural Calamities Coverage",
      description:
        "Covers losses due to natural disasters like storms and earthquakes.",
    },
    {
      title: "Fire and Explosion Coverage",
      description: "Protects against damages caused by fire and explosions.",
    },
    {
      title: "Reconditioning costs",
      description:
        "Covers expenses related to repairing or restoring damaged goods.",
    },
    {
      title: "SRCC for inland transit",
      description:
        "Protects against risks related to war, strikes, riots, and civil commotion for inland transit.",
    },
  ],
  exclusion: [
    {
      title: "Normal Wear & Tear",
      description: "Excludes damages due to normal wear and tear of goods.",
    },
    {
      title: "Inadequate Packaging",
      description: "Excludes losses from poor packaging.",
    },
    {
      title: "Inherent Vice",
      description: "Excludes losses from the inherent nature of the goods.",
    },
    {
      title: "Intentional Acts",
      description: "Excludes damages caused intentionally by the insured.",
    },
    {
      title: "Financial Defaults",
      description:
        "Excludes losses due to the insured's inability to meet financial obligations.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Marine Open Policy Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "When there is loss or damage during domestic or international transit",
    },
    {
      text: "When goods are being repaired or restored due to damage during transit",
    },
    { text: "Damage of shipments due to natural calamities or fire" },
    { text: "If the loss or damage is due to civil unrest or war" },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/D&HIndia@4x.webp`,
    width: "83",
    height: "40",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/MaanAluminium@4x.webp`,
    width: "123",
    height: "40",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/GreatGalleon@4x.webp`,
    width: "68",
    height: "36",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/WholeTruth@4x.webp`,
    width: "126",
    height: "32",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/PickrenewEnergy@4x.webp`,
    width: "128",
    height: "32",
  },
];

export const blogList = [
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/11.jpg",
    title: "5 Major Importance of Marine Open Transit Policies in India",
    description:
      "The bustling ports of India are a testament to the nation's thriving maritime trade. But with every shipment venturing across the vast ocean comes inherent risks. From unpredictable weather to unforeseen accidents, even the most carefully planned journeys can encounter unexpected challenges.",
    date: "3 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/major-importance-of-marine-open-transit-policies-in-india",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/11.jpg",
    title: "Marine Open Policy Vs Single Transit Policy",
    description: "",
    date: "3 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/marine-open-policy-vs-single-transit-policy",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/09/10.jpg",
    title: "Sales Turnover Policy Vs. Marine Open Policy",
    description: "",
    date: "A year ago",
    readTime: "3 min read",
    url: "https://www.bimakavach.com/blog/sales-turnover-policy-vs-marine-open-policy",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/05/3-1.jpg",
    title:
      "Marine Insurance: Unleashing the Key Principles for a Comprehensive Coverage",
    description: "",
    date: "A year ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/principles-of-marine-insurance",
  },
];
