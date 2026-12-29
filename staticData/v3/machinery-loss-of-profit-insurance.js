import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Machinery Loss of Profit Insurance?",
  description: "Machinery Loss of Profit Insurance (MLOP) covers financial losses incurred due to unexpected machinery breakdowns. It protects businesses from reduced income and increased operational costs during repair periods, ensuring continuity by compensating for lost profits and additional expenses arising from machinery failures.."
};

export const who_needs = {
  heading: "Who needs Machinery Loss of Profit Insurance cover?",
  whoCard: [
    {
      id: "mLOP1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/FMCG.webp`,
      title: "FMCG",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "mLOP2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TEXTILE.webp`,
      title: "Textile",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "mLOP3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/PLASTIC.webp`,
      title: "Plastics",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "mLOP4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/INDUSTRIAL_BOILERS.webp`,
      title: "Industrial Boilers",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "mLOP5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/AUTOMOTIVE.webp`,
      title: "Automotive",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "mLOP6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CHEMICALS.webp`,
      title: "Chemicals",
      annualTurnover: "₹0 Cr-₹700 Cr",
    },
  ]
};

export const why_do_you_need = {
  heading: "Why do you need Machinery Loss of Profit Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Protects against Income Loss",
      description: "MLOP Insurance ensures business continuity by covering income loss from unexpected machinery breakdowns, maintaining stability and operations."
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Covers Additional Expenses",
      description: "Reduces financial strain by covering operational expenses during machinery repairs, ensuring smooth business operations."
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Compensates for Lost Profits",
      description: "Helps maintain financial health by compensating for lost profits during downtime, ensuring employee salaries and business stability."
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Mitigates Financial Risks",
      description: "MLOP Insurance helps businesses recover quickly from significant financial losses caused by machinery breakdowns, ensuring efficient operation."
    },
    {
      icon: <RiskManagementIcon />,
      title: "Enhances Business Resilience",
      description: "Provides comprehensive coverage against machinery breakdowns, enhancing long-term business resilience and operational stability."
    },
  ],
};

export const useCases = {
  "Manufacturers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MLOP/Manufacturers.webp`,
  },
  "Food Processing Plants": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MLOP/Food.webp`,
  },
  "Textile Industries": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MLOP/Textile.webp`,
  },
  "Construction Companies": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MLOP/Construction.webp`,
  },
  "Printing and Publishing Firms": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/MLOP/Printing.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Machinery Loss of Profit Insurance <span>cover and exclude?</span>",
  coverages: [
    {
      title: "Business Interruption",
      description: "Compensates for lost income due to machinery breakdowns, ensuring financial stability during repair periods."
    },
    {
      title: "Additional Expenses",
      description: "Covers extra costs incurred to minimise interruption and maintain operations during machinery repair or replacement."
    },
    {
      title: "Temporary Equipment Rental",
      description: "Reimburses expenses for renting substitute machinery while the insured equipment is out of service."
    },
    {
      title: "Employee Wages and Salaries",
      description: "MLOP Insurance covers payroll expenses to retain staff during downtime caused by machinery breakdowns."
    },
    {
      title: "Loss of Gross Profit",
      description: "Compensates for the reduction in gross profit due to decreased production or service capacity after machinery breakdowns."
    },
    {
      title: "Increased Cost of Working",
      description: "MLOP Insurance covers additional costs of expedited production or alternative arrangements to mitigate the impact of machinery breakdowns."
    },
    {
      title: "Auditor's Fees",
      description: "Pays for fees associated with verifying and assessing the financial impact of machinery breakdowns on business operations."
    },
    {
      title: "Contingent Business Interruption",
      description: "Extends coverage to losses incurred from disruptions at suppliers or customers due to machinery breakdowns affecting business operations."
    },
    {
      title: "Express Freight",
      description: "MLOP Insurance covers costs for expedited delivery of replacement parts to minimise downtime during machinery repairs."
    },
    {
      title: "Professional Consultation",
      description: "Includes fees for specialised advice or consultations necessary to manage and mitigate the impact of machinery breakdowns."
    },
  ],
  exclusion: [
    {
      title: "Gradual Wear and Tear",
      description: "Excludes losses due to normal wear and tear or deterioration of machinery over time."
    },
    {
      title: "Pre-existing Conditions",
      description: "Damage or breakdowns resulting from known defects or conditions existing before the policy's inception are not covered."
    },
    {
      title: "Faulty Design or Installation",
      description: "Excludes losses caused by design flaws or improper installation of machinery."
    },
    {
      title: "Consequential Loss",
      description: "MLOP Insurance excludes indirect losses such as loss of market or goodwill due to machinery breakdowns."
    },
    {
      title: "Cyber Attacks",
      description: "Damage or losses resulting from cyber-attacks affecting machinery operations are typically excluded."
    },
    {
      title: "War and Terrorism",
      description: "MLOP Insurance excludes losses caused by war, terrorism, civil commotion, or military actions."
    },
    {
      title: "Government Actions",
      description: "Losses due to confiscation, seizure, or destruction of property by government order are excluded."
    },
    {
      title: "Unauthorized Modifications",
      description: "Excludes losses caused by unauthorized alterations or modifications to machinery."
    },
    {
      title: "Utility Supply Failure",
      description: "Losses due to failure of utility services not directly related to machinery breakdown are excluded."
    },
    {
      title: "Illegal Activities",
      description: "Losses resulting from illegal acts or violations of law by the insured are not covered."
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Machinery Loss of Profit Insurance can be registered in the below circumstances:",
  list: [
    { text: "When insured machinery suffers a breakdown" },
    { text: "If professional services are required to assess and manage the impact of machinery breakdowns" },
    { text: "If machinery breakdowns lead to interruption of business activities" },
    { text: "When repair or replacement of insured machinery is necessary" },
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
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/130.jpg",
    title: "What is Machinery Loss of Profit? What is Included and Not Included in it?",
    description: "Are you making use of machines for running your business? Does your business have assembly lines of machines for production? Then you have landed on the right space. Here we will discuss an interesting insurance product for manufacturers like you. ",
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
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/12/157-1.jpg",
    title: "Contractors Plant and Machinery Insurance: A Comprehensive Guide",
    description: "",
    date: "9 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/contractors-plant-and-machinery-insurance-a-comprehensive-guide",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/10/109.jpg",
    title: "What is a Machinery Breakdown Insurance Policy (MBD Policy)? What is Included in it?",
    description: "",
    date: "A year ago",
    readTime: "8 min read",
    url: "https://www.bimakavach.com/blog/what-is-a-machinery-breakdown-insurance-policy-what-is-included-in-it/",
  },
];