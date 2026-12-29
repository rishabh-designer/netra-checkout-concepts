import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Fire Loss of Profit Insurance?",
  description: "Fire Loss of Profit Insurance covers financial losses that a business incurs due to interruptions caused by fire. It compensates for lost revenue, additional operational expenses, and costs associated with temporary relocation, ensuring business continuity during the recovery period."
};

export const who_needs = {
  heading: "Who needs Fire Loss of Profit Insurance cover?",
  whoCard: [
    {
      id: "fLOPI1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/PHARMA.webp`,
      title: "Pharma",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "fLOPI2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/FMCG.webp`,
      title: "FMCG",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "fLOPI3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TEXTILE.webp`,
      title: "Textile",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "fLOPI4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/AUTOMOTIVE.webp`,
      title: "Automotive",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "fLOPI5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CHEMICALS.webp`,
      title: "Chemicals",
      annualTurnover: "₹0 Cr-₹700 Cr",
    },
    {
      id: "fLOPI6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/PLASTIC.webp`,
      title: "Plastics",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
  ]
};

export const why_do_you_need = {
  heading: "Why do you need Fire Loss of Profit Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Business Continuity",
      description: "Ensures operations continue smoothly by covering lost income during recovery from fire related damage.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Financial Stability",
      description: "Protects against significant revenue loss, maintaining financial health during fire-related disruptions.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Expense Management",
      description: "Covers extra expenses incurred to resume operations, such as temporary relocation and equipment rentals.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Risk Mitigation",
      description: "Reduces financial impact of unforeseen fire incidents, ensuring long-term business viability and growth.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Stakeholder Confidence",
      description: "Demonstrates proactive risk management, maintaining trust with investors, clients, and employees during recovery.",
    },
  ],
};

export const useCases = {
  "Retail Businesses": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/FLOP/Retail.webp`,
  },
  "Manufacturing Units": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/FLOP/Manufacturing.webp`,
  },
  "Hospitality Industry": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/FLOP/Hospitality.webp`,
  },
  "Service Provider": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/FLOP/Service.webp`,
  },
  "Educational Institutions": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/FLOP/Educational.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Fire Loss of Profit Insurance <span>cover and exclude?</span>",
  coverages: [
    {
      title: "Business Income Replacement",
      description: "Compensates for the loss of income during the period the business is unable to operate due to fire damage."
    },
    {
      title: "Extra Expenses",
      description: "Covers additional costs incurred to minimize the business interruption, such as renting temporary premises or hiring additional staff."
    },
    {
      title: "Temporary Relocation Costs",
      description: "Pays for the expenses associated with moving to and operating from a temporary location while the damaged property is being repaired."
    },
    {
      title: "Fixed Costs",
      description: "Covers ongoing fixed expenses such as rent, utilities, and salaries that continue even when the business is not operational."
    },
    {
      title: "Profit Loss Coverage",
      description: "Reimburses the expected profits lost due to the interruption caused by fire damage."
    },
    {
      title: "Cost of Repair Delays",
      description: "Covers the financial impact of delays in repairs due to factors beyond the business's control, like obtaining permits or construction delays."
    },
    {
      title: "Contingent Business Interruption",
      description: "Provides coverage for income loss due to fire damage at a key supplier's or customer's premises affecting the business operations."
    },
    {
      title: "Extended Period of Indemnity",
      description: "Offers additional coverage for loss of income even after the property is restored but before the business returns to its pre-loss level."
    },
    {
      title: "Utility Services Interruption",
      description: "Covers income loss due to interruptions in essential utility services like electricity, water, or gas caused by fire damage."
    },
    {
      title: "Audit Fees",
      description: "Covers the cost of hiring accountants to prepare and verify claims related to the fire loss of profit insurance."
    },
  ],
  exclusion: [
    {
      title: "Non-Fire Related Losses",
      description: "Losses not directly caused by fire, such as floods or earthquakes, are excluded from this coverage."
    },
    {
      title: "Intentional Acts",
      description: "Losses resulting from intentional or fraudulent acts by the insured or their representatives are not covered."
    },
    {
      title: "War and Terrorism",
      description: "Losses caused by war, terrorism, or civil commotion are generally excluded from fire loss of profit insurance policies."
    },
    {
      title: "Nuclear Risks",
      description: "Damages or losses resulting from nuclear reactions, radiation, or radioactive contamination are not covered."
    },
    {
      title: "Government Actions",
      description: "Losses due to seizure, confiscation, or destruction of property by order of the government are excluded."
    },
    {
      title: "Utility Supply Failure",
      description: "Losses caused by utility supply failures not directly related to fire damage at the insured premises are excluded."
    },
    {
      title: "Wear and Tear",
      description: "Damages resulting from normal wear and tear, gradual deterioration, or lack of maintenance are not covered."
    },
    {
      title: "Uninsured Perils",
      description: "Losses caused by perils not specifically covered under the fire insurance policy, such as cyber attacks, are excluded."
    },
    {
      title: "Unoccupied Property",
      description: "Losses occurring when the insured property is unoccupied for a period specified in the policy without prior notification to the insurer are excluded."
    },
    {
      title: "Illegal Activities",
      description: "Losses resulting from illegal activities or violations of law by the insured or any covered individuals are not covered."
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Fire Loss of Profit Insurance can be registered in the below circumstances:",
  list: [
    { text: "Property suffers damage or destruction due to a fire outbreak" },
    { text: "Business experiences theft or burglary" },
    { text: "Business operations are disrupted due to fire or burglary" },
    { text: "Claim meets the specific terms and conditions outlined in your insurance policy" },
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
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/93.jpg",
    title: "What is Fire Loss of Profit? What is Included in It?",
    description: "FLOP insurance compensates the insured business for the loss of net profit and continuing fixed expenses during the indemnity period resulting from the fire incident, helping to maintain financial stability during the recovery period.",
    date: "A year ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/what-is-fire-loss-of-profit-what-is-included-in-it",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/06/79.jpg",
    title: "How fire loss of profit insurance can save your business",
    description: "",
    date: "3 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/fire-loss-of-profit-insurance-can-save-your-business",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/04/13.jpg",
    title: "What is Fire Insurance? What Does it Cover and Not Cover?",
    description: "",
    date: "A year ago",
    readTime: "16 min read",
    url: "https://www.bimakavach.com/blog/what-is-fire-insurance",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/31.jpg",
    title: "What is ‘Direct Cause of Loss’ in Fire Insurance",
    description: "",
    date: "A year ago",
    readTime: "6 min read",
    url: "https://www.bimakavach.com/blog/how-many-perils-are-in-fire-insurance",
  },
];
