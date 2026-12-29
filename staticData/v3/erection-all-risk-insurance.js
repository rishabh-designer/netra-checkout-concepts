import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Erection All Risk Insurance?",
  description:
    "Erection All Risk Insurance (EAR) is a complete policy designed to cover various risks associated with the erection and installation of machinery, equipment, and structures. It provides financial protection against physical damage, third-party liabilities, and other unforeseen events during the installation phase.",
};

export const who_needs = {
  heading: "Who needs Erection All Risk Insurance cover?",
  whoCard: [
    {
      id: "eAR1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ENERGY.webp`,
      title: "Energy",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "eAR2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "eAR3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CONSTRUCTION.webp`,
      title: "Construction",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "eAR4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CIVIL_ENGINEERING.webp`,
      title: "Civil Engineering",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "eAR5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/DEVELOPERS.webp`,
      title: "Developers",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "eAR6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CONTRACTORS.webp`,
      title: "Contractors",
      annualTurnover: "₹0 Cr-₹700 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Erection All Risk Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Covers property damage",
      description: "Protects against damages during erection and installation.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Provides liability coverage",
      description:
        "Shields against third-party claims for injuries or property damage",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Mitigates financial risks",
      description: "Ensures project continuity by covering unexpected losses.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Enhances project credibility",
      description: "Demonstrates commitment to risk management.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Essential for comprehensive project protection",
      description:
        "Manages a wide range of erection-related risks effectively.",
    },
  ],
};

export const useCases = {
  "Industrial Installations": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAR/Industrial.webp`,
  },
  "Power Plants": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAR/Power.webp`,
  },
  "Infrastructure Projects": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAR/Infrastructure.webp`,
  },
  "Commercial Buildings": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAR/Commercial.webp`,
  },
  "Renewable Energy Projects": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAR/Renewable.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Erection All Risk Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Equipment Damage Coverage",
      description:
        "Covers repair or replacement costs for damaged equipment and structures during installation.",
    },
    {
      title: "Third-Party Liability",
      description:
        "Provides protection against legal liabilities for third-party injuries or property damage.",
    },
    {
      title: "Natural disasters",
      description:
        "Covers damages from storms, floods, earthquakes, and other natural disasters.",
    },
    {
      title: "Debris removal",
      description:
        "Covers costs of of debris removal following an insured event.",
    },
    {
      title: "Negligence and Errors",
      description:
        "EAR Policy covers losses due to human errors in design, planning, or supervision.",
    },
    {
      title: "Damage to surrounding property",
      description:
        "Covers loss or damage to property located on or adjacent to the site.",
    },
  ],
  exclusion: [
    {
      title: "Wear and Tear",
      description: "Excludes damages due to normal wear and tear.",
    },
    {
      title: "Pre-Existing Conditions",
      description:
        "EAR Policy excludes damages existing before the policy start date.",
    },
    {
      title: "Defective Design",
      description: "Excludes losses due to faulty design or workmanship.",
    },
    {
      title: "Intentional Acts",
      description: "Excludes damages caused intentionally by the insured.",
    },
    {
      title: "War and Terrorism",
      description:
        "EAR Policy excludes damages due to acts of war or terrorism.",
    },
    {
      title: "Nuclear Risks",
      description: "Excludes damages from nuclear reactions or contamination.",
    },
    {
      title: "Contractual Liability",
      description:
        "Excludes liabilities assumed under contract unless otherwise covered.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Erection All Risk Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "If materials or property gets damaged during installation or erection",
    },
    { text: "When third-party property gets damaged during installation" },
    { text: "If a natural disaster causes loss during erection" },
    { text: "If debris removal is needed after damage" },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/RiteWater@4x.webp`,
    width: "34",
    height: "32",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Enercon@4x.webp`,
    width: "120",
    height: "24",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/TapiPrestressedProducts@4x.webp`,
    width: "72",
    height: "42",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/VRS@4x.webp`,
    width: "76",
    height: "32",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/ManIndustires@4x.webp`,
    width: "108",
    height: "24",
  },
];

export const blogList = [
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/49.jpg",
    title:
      "Safeguarding Your Investments: The Role of Erection All Risk Insurance in India's Infrastructure Projects",
    description:
      "If you own an infrastructure project, hat’s off to you! This is because contributing towards building India's future is no small feat. In India, the infrastructure sector is a pivotal driver of economic growth and development. From towering skyscrapers to sprawling highways, infrastructure projects require immense planning, resources, and yes, a healthy dose of risk management.",
    date: "4 months ago",
    readTime: "3 min read",
    url: "https://www.bimakavach.com/blog/the-role-of-erection-all-risk-insurance-in-indias-infrastructure-projects",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/01/104.jpg",
    title: "Erection All Risk Policy: Meaning, Scope, Features, Coverages",
    description: "",
    date: "6 months ago",
    readTime: "6 min read",
    url: "https://bimakavach.com/blog/erection-all-risk-policy-meaning-scope-features-coverages/",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/05/48.jpg",
    title:
      "10 Common Misconceptions About Erection All Risk Insurance in India",
    description: "",
    date: "4 months ago",
    readTime: "4 min read",
    url: "https://www.bimakavach.com/blog/common-misconceptions-about-erection-all-risk-insurance-in-india",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/08/121.jpg",
    title: "What is EAR Insurance? What is Included and Not Included in It?",
    description: "",
    date: "A year ago",
    readTime: "9 min read",
    url: "https://www.bimakavach.com/blog/what-is-erection-all-risk-insurance-what-is-included-and-not-included-in-it",
  },
];
