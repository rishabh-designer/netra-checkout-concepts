import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Fire Insurance?",
  description: "Fire Insurance covers losses from fire and theft for businesses. It covers accidental fires & associated damages, caused by riots, earthquake, flood or natural calamities and provides compensation to the insured parties to recover from fire incidents."
};

export const who_needs = {
  heading: "Who needs Fire Insurance cover?",
  whoCard: [
    {
      id: "fI1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "fI2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TRADE.webp`,
      title: "Traders",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
    {
      id: "fI3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/RETAIL.webp`,
      title: "Retailers",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "fI4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/WAREHOUSES.webp`,
      title: "Warehouses",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "fI5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/AGRI_PROCESSING.webp`,
      title: "Agri Processing",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "fI6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SERVICE.webp`,
      title: "Services",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
  ]
};

export const why_do_you_need = {
  heading: "Why do you need Fire Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Protects Property and Assets",
      description: "Safeguards buildings, equipment, and inventory from the costs arising due to fire, theft and natural calamities ensuring business continuity."
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Financial Security",
      description: "Provides compensation for damages, reducing the financial impact of fire and burglary incidents."
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Legal Compliance",
      description: "Helps meet regulatory requirements for businesses to have adequate insurance coverage against fire and theft."
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Business Recovery Support",
      description: "Facilitates quick recovery and minimal operational disruption after fire or burglary incidents."
    },
    {
      icon: <RiskManagementIcon />,
      title: "Reputation Management",
      description: "Maintains trust with stakeholders by ensuring prompt recovery and minimal disruption after incidents."
    },
  ],
};

export const useCases = {
  "Retail Businesses": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Fire/Retail.webp`,
  },
  "Manufacturing Units": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Fire/Manufacturing.webp`,
  },
  "Office Buildings": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Fire/Office.webp`,
  },
  "Warehouses": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Fire/Warehouses.webp`,
  },
  "Hospitality Sector": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Fire/Sector.webp`,
  }
};

export const all_you_need_to_know = {
  heading: "What does Fire Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Fire Damage",
      description: "Fire Insurance protects insured property, including buildings and contents, against damage caused by fire and related perils such as lightning and explosion."
    },
    {
      title: "Burglary and Theft",
      description: "Fire Insurance provides compensation for losses resulting from theft or burglary, including damage caused to property during the incident."
    },
    {
      title: "Business Interruption",
      description: "Fire Insurance covers loss of income and additional expenses incurred due to temporary shutdowns caused by fire or burglary at the insured premises."
    },
    {
      title: "Damage to Contents",
      description: " Includes coverage for damage or loss of business inventory, furniture, fixtures, and equipment due to fire or burglary."
    },
    {
      title: "Replacement Cost",
      description: "Pays for the cost of replacing damaged or stolen property with new items of similar kind and quality, without deducting for depreciation."
    },
    {
      title: "Temporary Accommodation",
      description: "Covers the cost of temporary accommodation or renting alternative premises while the insured property is being repaired or rebuilt after a covered loss."
    },
    {
      title: "Fire Department Charges",
      description: "Reimburses expenses incurred from fire department services used to mitigate or extinguish a fire at the insured property."
    },
    {
      title: "Legal Expenses",
      description: "Fire Insurance covers legal costs and expenses incurred in defending against claims related to fire or burglary incidents at the insured premises."
    },
    {
      title: "Debris Removal",
      description: "Pays for the cost of removing debris resulting from a fire or burglary incident to facilitate the restoration of the insured property."
    },
    {
      title: "Explosion Coverage",
      description: "Fire Insurance provides coverage for damage caused by explosions, including those resulting from gas leaks or other unforeseen events."
    },
  ],
  exclusion: [
    {
      title: "Intentional Acts",
      description: "Excludes coverage for losses caused intentionally by the insured or any person acting with their consent."
    },
    {
      title: "War and Terrorism",
      description: "Losses resulting from war, acts of terrorism, or civil unrest are typically not covered under standard Fire Insurance policies."
    },
    {
      title: "Wear and Tear",
      description: "Damage due to gradual wear and tear, deterioration, or lack of maintenance of the insured property is not covered Fire Insurance."
    },
    {
      title: "Loss of Documents or Money",
      description: "Excludes coverage for loss of valuable papers, documents, cash, or currency resulting from fire or burglary."
    },
    {
      title: "Employee Dishonesty",
      description: "Losses due to dishonest acts or theft committed by employees are generally excluded from coverage."
    },
    {
      title: "Nuclear Hazard",
      description: "Damage caused by nuclear reactions, radiation, or radioactive contamination is not covered under Fire Insurance."
    },
    {
      title: "Consequential Loss",
      description: "Excludes indirect or consequential losses such as loss of market, loss of goodwill, or loss of profit due to fire or burglary."
    },
    {
      title: "Unoccupied Property",
      description: "Losses occurring when the insured property is unoccupied beyond a specified period without adequate safeguards in place."
    },
    {
      title: "Property Not Insured",
      description: "Excludes coverage for property not specifically listed or covered under the Fire Insurance policy."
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
    "A claim under Fire Insurance can be registered in the below circumstances:",
  list: [
    { text: "Property suffers damage or destruction due to a fire outbreak" },
    { text: "Business experiences theft or burglary" },
    { text: "Business operations are disrupted due to fire or burglary" },
    { text: "Claim meets the specific terms and conditions outlined in your policy" },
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
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/31.jpg",
    title: "What is ‘Direct Cause of Loss’ in Fire Insurance",
    description: "Fire – a devastating force with the potential to cripple businesses and wipe out years of hard work. While Fire Insurance offers a layer of financial protection, understanding the specifics of your policy is crucial. One critical term in any business Fire Insurance Policy in India is ‘Direct Cause of Loss’. This seemingly simple phrase can have significant implications for your claim payout in the unfortunate event of a fire.",
    date: "A year ago",
    readTime: "6 min read",
    url: "https://bimakavach.com/blog/what-is-direct-cause-of-loss-in-fire-insurance/",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/13.jpg",
    title: "Which Are Earthquake Zones For Fire Insurance In India?",
    description: "",
    date: "A year ago",
    readTime: "5 min read",
    url: "https://www.bimakavach.com/blog/which-are-earthquake-zones-for-fire-insurance-in-india",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/09/79.jpg",
    title: "Explain the Claim Settlement Process in Fire Insurance",
    description: "",
    date: "A year ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/explain-the-claim-settlement-process-in-fire-insurance",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/07/40.jpg",
    title: "What are Various Types of Fire Insurance Policy?",
    description: "",
    date: "A year ago",
    readTime: "7 min read",
    url: "https://www.bimakavach.com/blog/what-are-various-types-of-fire-insurance-policy-l",
  },
];
