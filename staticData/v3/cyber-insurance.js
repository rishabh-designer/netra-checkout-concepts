import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Cyber Insurance?",
  description:
    "Cyber Insurance provides comprehensive coverage against a wide range of digital threats that businesses face. It includes protection against data breaches, cyber-attacks, and other cyber-related incidents. This insurance covers the costs of legal defense, notification and response expenses, and liabilities arising from cyber incidents.",
};

export const who_needs = {
  heading: "Who needs Cyber Insurance cover?",
  whoCard: [
    {
      id: "cI1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TELECOM.webp`,
      title: "IT_ITES_Telecom",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "cI2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/BFSI.webp`,
      title: "BFSI",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "cI3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/E-COMMERCE.webp`,
      title: "Ecommerce",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "cI4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MEDIA.webp`,
      title: "Media",
      annualTurnover: "₹0 Cr-₹50 Cr",
    },
    {
      id: "cI5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/HEALTH_HOSPITALITY.webp`,
      title: "Health and Hospitality",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "cI6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CONSULTING.webp`,
      title: "Consulting",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
  ]
};

export const why_do_you_need = {
  heading: "Why do you need Cyber Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Financial Protection",
      description: "Ensures your business can handle expensive legal fees.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Business Continuity",
      description:
        "Ensures operations can continue smoothly despite cyber incidents and disruptions.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Reputation Management",
      description:
        "Helps manage public relations and maintain trust with customers and stakeholders.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Legal Support",
      description:
        "Provides assistance with legal liabilities arising from cyber incidents and breaches.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Enhances Business Credibility",
      description:
        "Helps increase business credibility as it covers third-parties such as you clients in the event of a cyber attack.",
    },
  ],
};
export const useCases = {
  Healthcare: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Cyber/Healthcare.webp`,
    title: "For Healthcare",
  },
  "Financial Services": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Cyber/Financial.webp`,
  },
  "Retail and E-commerce": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Cyber/Retail.webp`,
  },
  "Technology and IT Services": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Cyber/Technology.webp`,
  },
  "Legal and Professional Services": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Cyber/Legal.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Cyber Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Legal Representation Costs",
      description:
        "Covers legal defense costs, including hiring lawyers for court appearances, negotiations with regulators, and any settlements or judgments arising from cyber incidents.",
    },
    {
      title: "Malware Attack",
      description:
        "Cyber insurance can help businesses recover from a malware attack by covering the costs of restoring affected systems and defending against potential lawsuits from impacted parties.",
    },
    {
      title: "Identity Theft",
      description:
        "This coverage safeguards your finances in case of identity theft. It reimburses you for legal fees, settlements, and any costs associated with pursuing claims against the responsible party, along with other theft-related expenses.",
    },
    {
      title: "Cyber Intrusion Losses",
      description:
        "This coverage safeguards your business from financial losses if a cyberattack leads to fraudulent payments being sent to unauthorized third parties.",
    },
    {
      title: "Cyberstalking",
      description:
        "This coverage safeguards businesses from cyberstalking and harassment, including the costs of legal defense if a lawsuit arises.",
    },
    {
      title: "Cyber Extortion",
      description:
        "This coverage shields businesses from cyber extortion attempts, including those delivered electronically through email or the internet.",
    },
    {
      title: "Data Breach or Privacy",
      description:
        "This coverage helps businesses defend themselves against legal claims arising from data breaches or privacy violations.",
    },
    {
      title: "Computer Forensics",
      description:
        "In the event of a data breach, this coverage finances the hiring of computer forensics experts to investigate, mitigate damage, and prevent future security incidents.",
    },
    {
      title: "Reputational Damage",
      description:
        "This coverage helps you manage the reputational fallout from a data breach by providing resources for public relations experts and covering the cost of brand reputation restoration efforts for a defined period after the incident.",
    },
    {
      title: "Third-party Liability",
      description:
        "Covers legal costs and damages for conduit liability, impaired access, reputational harm, and related offenses resulting from cyber activities.",
    },
  ],
  exclusion: [
    {
      title: "Email Spoofing and Phishing",
      description:
        "Certain cyber insurance policies might exclude coverage for specific social engineering attacks, like email spoofing and phishing, which are typically covered by commercial crime insurance policies.",
    },
    {
      title: "Physical Injury, Disease, Disability, Sickness, or Death",
      description:
        "A cyber insurance policy excludes claims for physical injury, disease, disability, or death but covers mental injury resulting from breaches of data protection laws by the company.",
    },
    {
      title: "Incidents/Litigations Prior to Policy Commencement",
      description:
        "Claims from incidents before policy start aren't covered: cyberstalking, IT theft, malware, phishing, email spoofing, extortion, privacy breaches, and third-party data breaches.",
    },
    {
      title: "Losses or Damages Caused by War or Government Actions",
      description:
        "This policy excludes coverage for events resulting from acts of war, such as invasion, military action, or civil unrest. Additionally, it doesn't cover government seizures of property or damages caused by authorities.",
    },
    {
      title: "Dishonest or Improper Conduct",
      description:
        "Claims arising from intentional non-compliance with rulings, fraudulent acts by the policyholder, or criminal breaches of law by employees, outsourcers, or partners are not covered.",
    },
    {
      title: "Contractual Liability",
      description:
        "Claims involving incentives offered by the policyholder to customers, such as rebates, price reductions, credits, promotions, awards, or other incentives, are not covered.",
    },
    {
      title: "Inadequate security measures",
      description:
        "Failure to implement adequate data security measures nullifies coverage for related costs under the cyber insurance policy.",
    },
    {
      title: "Employee oversight",
      description:
        "Cyber insurance policy often exclude coverage for incidents caused by employee negligence or human error.",
    },
    {
      title: "Internal attacks",
      description:
        "This policy excludes coverage for cyber incidents caused by employee mistakes or malicious actions.",
    },
    {
      title: "Advancements in technology",
      description:
        "Cyber insurance reimburses you for costs associated with responding to the attack, but doesn't cover system improvements or unrelated expenses.",
    },
    {
      title: "Previously identified security flaws",
      description:
        "Cyber insurance won't cover losses due to security flaws the company already knew about.",
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Cyber Insurance can be registered in the below circumstances:",
  list: [
    { text: "Unauthorized access or disclosure of sensitive information" },
    {
      text: "Demands for ransomware payment or threats to release sensitive data",
    },
    {
      text: "Physical or virtual damage to computer systems from cyber events",
    },
    {
      text: "Costs associated with lawsuits and regulatory fines stemming from cyber incidents",
    },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Coffeebean_Consulting@4x.webp`,
    width: "25",
    height: "32",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Sportskeeda@4x.webp`,
    width: "155",
    height: "20",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Clevertap@4x.webp`,
    width: "87",
    height: "32",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Imagnum@4x.webp`,
    width: "100",
    height: "32",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Doloop@4x.webp`,
    width: "140",
    height: "32",
  },
];