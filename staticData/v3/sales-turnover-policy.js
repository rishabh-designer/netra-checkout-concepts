import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Sales Turnover Policy?",
  description:
    "A Sales Turnover Policy (STOP) in marine insurance protects the predicted annual sales turnover of a company during transit. It protects against risks during transportation like fire, accidents, theft, and more. This policy benefits businesses involved in regular shipping, eliminating the need for separate policies for each shipment.",
};

export const who_needs = {
  heading: "Who needs Sales Turnover Policy cover?",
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
  heading: "Why do you need Sales Turnover Policy?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Comprehensive Coverage",
      description:
        "Protects against various transportation risks like theft, damage, accidents, and natural disasters during transit.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Streamlined Administration",
      description:
        "Simplifies insurance management by focusing on sales turnover data rather than individual consignments.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Cost Efficiency",
      description:
        "Potential savings on premiums based on sales volume, with options for quarterly or semi-annual payments.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Flexibility",
      description:
        "Allows businesses to adjust coverage as sales fluctuate and request refunds for unused insurance.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Industry Relevance",
      description:
        "Ideal for industries with complex internal transits, such as manufacturing, distribution, and retail sectors.",
    },
  ],
};

export const useCases = {
  Exporters: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/STOP/Exporters1.webp`,
  },
  Wholesalers: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/STOP/Wholesalers.webp`,
  },
  Manufacturers: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/STOP/Manufacturers.webp`,
  },
  "Retail Chains": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/STOP/Retail.webp`,
  },
  "E-commerce Platforms": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/STOP/commerce.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Sales Turnover Policy <span>cover and exclude?",
  coverages: [
    {
      title: "Domestic Purchase of Raw Materials, Consumables, etc",
      description:
        "The policy covers raw materials, consumables, and domestically procured goods during transit to protect against damage, theft, accidents, and unforeseen events causing loss or damage.",
    },
    {
      title: "Imports and Customs Duty",
      description:
        " A STOP policy may cover customs duties paid on imported goods in case of loss, helping reimburse these costs and mitigating financial impacts on the business.",
    },
    {
      title: "Inter-depot, Inter-factory, and Inter-warehouse Transfer",
      description:
        "A STOP policy extends coverage to goods moving between company depots or storage locations, ensuring protection against damage, theft, or loss during transit. ",
    },
    {
      title: "Domestic Sales of Finished Goods",
      description:
        "A STOP policy provides coverage for the domestic transit of finished goods within India, protecting against risks during transportation from manufacturing facilities  to customers, distributors, or retailers via road, rail, or other means of transport.",
    },
    {
      title: "Export Sales (FOB/CIF)",
      description:
        "This policy safeguards export sales on free-on-board (FOB) or cost, insurance, and freight (CIF) terms. FOB coverage starts at Indian port loading, protecting goods during voyage. CIF extends coverage to transit and overseas delivery.",
    },
    {
      title: "Theft, Pilferage & Non-delivery (TNPD)",
      description:
        "These policies offer fundamental protection against perils encountered during the journey of goods, ensuring compensation for stolen, pilfered, or undelivered items.",
    },
    {
      title: "Explosion",
      description:
        "Explosion coverage safeguards your shipment and any cargo or property onboard during explosive incidents. It also covers salvage costs and liability for damages to other carriers and property.",
    },
    {
      title: "Temporary Storage Cover at Intermediate Locations",
      description:
        "This policy provides extensive coverage not just during goods transit but also during temporary storage at intermediate locations, ensuring protection when goods are stationary awaiting further transportation or processing.",
    },
    {
      title: "Natural Calamities",
      description:
        "This coverage protects against damages or losses to cargo caused by natural disasters such as storms, hurricanes, earthquakes, or tsunamis.",
    },
  ],
  exclusion: [
    {
      title: "Normal Wear & Tear, Volume & Weight Loss, Liquid Leakage",
      description:
        "Losses or damages resulting from weight loss, volume loss, liquid leaks, or normal wear and tear are excluded from coverage for insured items.",
    },
    {
      title: "Inadequate Packaging",
      description:
        "Loss resulting from the insured's negligence or failure to take reasonable precautions when packaging or preparing the insured item for delivery is not covered by the policy.",
    },
    {
      title: "Intentional or Wilful Activities by The Insured",
      description:
        "This insurance policy excludes losses or damages caused intentionally or wilfully by the insured or their representatives, including deliberate damage to their own cargo.",
    },
    {
      title: "Inherent Nature",
      description:
        "Loss or damage caused by the inherent characteristics or flaws of the insured item is not covered under this policy.",
    },
    {
      title: "Default in Financial Commitments",
      description:
        "This exclusion applies to losses or damages caused by a business failing to meet its financial obligations, such as defaulting on a loan. It often applies when a business cannot fulfill delivery or transportation contracts due to financial constraints.",
    },
    {
      title: "Nuclear Risks",
      description: "Excludes damages from nuclear reactions or contamination.",
    },
    {
      title: "Pollution and Contamination",
      description: "Excludes losses due to pollution or contamination.",
    },
    {
      title: "Contractual Liability",
      description:
        "Excludes liabilities assumed under contract unless otherwise covered.",
    },
    {
      title: "Consequential Losses",
      description: "Excludes business interruption or loss of profits.",
    },
    {
      title: "Government Seizure",
      description: "Excludes losses from government actions or seizures.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Marine Sales Turnover Policy Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "When there is damage of raw materials or finished goods procured",
    },
    { text: "If goods are stolen during transit from origin to destination" },
    { text: "Damage to goods moving between storage locations" },
    { text: "When goods are damaged due to natural calamities" },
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
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/09/10.jpg",
    title: "Sales Turnover Policy Vs. Marine Open Policy",
    description:
      "Insurance plays a crucial role in protecting businesses from potential risks and financial losses. Two common types of insurance policies used by companies involved in international trade are the sales turnover policy and the marine open policy. In this article, we will explore the major points of differences between these two policies and discuss their respective benefits.",
    date: "A year ago",
    readTime: "3 min read",
    url: "https://www.bimakavach.com/blog/sales-turnover-policy-vs-marine-open-policy",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/11.jpg",
    title: "Explain the Claim Settlement Process in Marine Insurance",
    description: "",
    date: "10 months ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/explain-the-claim-settlement-process-in-marine-insurance",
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
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/04/7.jpg",
    title: "Meaning of Marine Insurance. Types of Marine Insurance",
    description: "",
    date: "A year ago",
    readTime: "15 min read",
    url: "https://www.bimakavach.com/blog/what-is-marine-insurance",
  },
];
