import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Single Transit Insurance?",
  description:
    "A single transit policy safeguards goods from origin to destination across all modes of transport—road, air, rail, sea, courier, and postal services. This marine insurance subset offers protection for specific journeys, securing cargo against loss or damage.",
};

export const who_needs = {
  heading: "Who needs Single Transit Policy Insurance cover?",
  whoCard: [
    {
      id: "sTP1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TRADE.webp`,
      title: "Traders",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
    {
      id: "sTP2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/FMCG.webp`,
      title: "FMCG",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "sTP3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "sTP4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/E-COMMERCE.webp`,
      title: "Ecommerce",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "sTP5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/EXPORTS.webp`,
      title: "Exporters",
      annualTurnover: "₹0 Cr-₹3,000 Cr",
    },
    {
      id: "sTP6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TEXTILE.webp`,
      title: "Textiles",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Single Transit Policy Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Financial protection",
      description:
        "Safeguards against financial loss from damage or loss of goods during transit.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Comprehensive coverage",
      description:
        "Provides coverage for various transportation modes, including road, air, rail, sea, and courier services.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Business continuity",
      description:
        "Ensures business continuity by protecting shipments from origin to destination.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Facilitates smooth trade",
      description:
        "Mitigates risks associated with international and domestic shipping, offering peace of mind to businesses.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Maintains credibility",
      description:
        "Helps meet contractual obligations and customer expectations by ensuring goods arrive safely and undamaged.",
    },
  ],
};

export const useCases = {
  "Importers and Exporters": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Single/Importers.webp`,
  },
  "Freight Forwarders": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Single/Freight.webp`,
  },
  Manufacturers: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Single/Manufacturers.webp`,
  },
  Retailers: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Single/RETAIL.webp`,
  },
  "E-commerce Businesses": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Single/Businesses.webp`,
  },
};

export const all_you_need_to_know = {
  coverages: [
    {
      title: "Fire Accident",
      description:
        "This coverage protects against fire-related damages, including firefighting expenses, smoke damage, and water damage from fire suppression agents.",
    },
    {
      title: "Collision, Overturning, or Derailment",
      description:
        "This insurance covers damage or loss from vehicle accidents like collisions, overturns, or derailments, including salvage and recovery costs.",
    },
    {
      title: "Sinking",
      description:
        "This insurance covers losses from a transport sinking or overturning, including salvage costs and damages to other vessels or assets.",
    },
    {
      title: "Natural Calamities",
      description:
        "This protects against losses from natural disasters like hurricanes, earthquakes, tsunamis, and storms.",
    },
    {
      title: "Reconditioning Cost",
      description:
        "After a covered loss, this coverage pays for repairs to restore the carrier's original condition. It includes machinery, equipment, and item replacement costs, plus labor, materials, shipping, and storage expenses.",
    },
    {
      title: "Explosion",
      description:
        "This coverage protects your shipment and onboard cargo from explosions or similar events. It also covers salvage, recovery costs, and liabilities for damage to other carriers and properties.",
    },
    {
      title: "Damages suffered during loading and unloading",
      description:
        "This coverage protects against damages during loading and unloading referring to harm or loss suffered by goods during transfer onto or off vehicles.",
    },
  ],
  exclusion: [
    {
      title: "Intentional or Wilful Activities by the Insured",
      description:
        "Marine Transit Insurance Policy excludes coverage for damages or losses resulting from deliberate actions by the insured or their representatives, including intentional damage to their own cargo.",
    },
    {
      title: "Normal Wear & Tear",
      description:
        "Marine Transit Insurance policy excludes coverage for losses or damages caused by weight loss, volume loss, liquid leakage, or normal wear and tear.",
    },
    {
      title: "Inadequate Packaging",
      description:
        "Losses resulting from the insured's negligence or inadequate precautions during packaging or preparation of items for delivery are not covered.",
    },
    {
      title: "Inherent Nature",
      description:
        "Damages or losses caused by inherent characteristics or defects of the insured item are excluded from coverage.",
    },
    {
      title: "Damages Caused by Riots, Strikes, or War",
      description:
        "Loss or damage to items during riots, civil disturbances, or wars is not covered. Additional insurance options may provide coverage for these risks.",
    },
    {
      title: "Default in Financial Commitments",
      description:
        "This Marine Transit Insurance policy exclusion applies to losses or damages resulting from a transport or delivery entity's financial default, such as loan defaults or inability to fulfill contractual obligations.",
    },
    {
      title: "Delay in Delivery",
      description:
        "Marine Transit Insurance policy excludes coverage for damages or losses due to delivery delays, unless the delay directly causes physical damage or loss to the insured items.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Single Transit Policy Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "When goods are damaged by fire, natural calamities, or sinking during transit",
    },
    {
      text: "If goods during transit are overturned or face collision when being transported",
    },
    {
      text: "When goods are being repaired or restored due to damage during transit",
    },
    { text: "Goods are damaged while loading or unloading during transit" },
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
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/11.jpg",
    title: "Explain the Claim Settlement Process in Marine Insurance",
    description:
      "Marine insurance is a type of insurance that covers the loss or damage of ships, cargo, terminals, and other transport-related property. It provides protection to the owners of these properties against financial loss caused by various perils that can occur during transportation. The claim settlement process in marine insurance is an important aspect that ensures that the policyholders receive the compensation they deserve in case of any loss or damage.",
    date: "10 months ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/explain-the-claim-settlement-process-in-marine-insurance",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/142.jpg",
    title: "Marine Open Policy Vs Single Transit Policy",
    description: "",
    date: "3 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/marine-open-policy-vs-single-transit-policy/",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/01/111.jpg",
    title:
      "Insurable Interest in Marine Insurance in India: Understanding the Basics",
    description: "",
    date: "7 months ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/insurable-interest-in-marine-insurance-in-india-understanding-the-basics",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/02/6.jpg",
    title: "Marine Transit Insurance (Inland): Meaning & Inclusions",
    description: "",
    date: "9 months ago",
    readTime: "3 min read",
    url: "https://bimakavach.com/blog/marine-transit-insurance-inland-meaning-inclusions/",
  },
];
