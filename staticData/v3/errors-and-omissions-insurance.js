import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Professional Indemnity Insurance?",
  description:
    "Professional Indemnity Insurance also known as Errors and Omissions Insurance is your shield against potential legal claims that may arise from the professional services you provide. This coverage includes the costs of defending against negligence claims brought by clients and any damages awarded in such civil lawsuits.",
};

export const who_needs = {
  heading: "Who needs Professional Indemnity Insurance cover?",
  whoCard: [
    {
      id: "eO2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TELECOM.webp`,
      title: "IT_ITES_Telecom",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "eO3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/BFSI.webp`,
      title: "BFSI",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "eO4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ARCHITECTURE.webp`,
      title: "Architect",
      annualTurnover: "₹0 Cr-₹50 Cr",
    },
    {
      id: "eO5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CONSULTING.webp`,
      title: "Consulting",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
    {
      id: "eO6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/EDUCATION_ED-TECH.webp`,
      title: "Education/Ed-tech",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "eO7",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SOFTWARE_SERVICE.webp`,
      title: "SaaS",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Professional Indemnity Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Claims from Clients",
      description:
        "E&O Insurance safeguards against financial losses due to errors, software bugs, or omissions, ensuring continuity and protecting your business from claims that may arise.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Legal Defense",
      description:
        "Covers legal costs for defending the business in court, relieving financial burdens amid lawsuits for smooth operations.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Professional Services Coverage",
      description:
        "Protect your company from claims related to errors or delays in professional services with E&O insurance, ensuring clients receive financial compensation for any harm caused.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Contractual Requirement",
      description:
        "To ensure protection from errors and missed deadlines, clients frequently look for E&O insurance coverage as a requirement in their contracts.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Maintaining Professional Reputation",
      description:
        "E&O Insurance safeguards your professional reputation by covering the costs of defending against unfounded claims, protecting your credibility in the industry.",
    },
  ],
};

export const useCases = {
  "Professional Service Providers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/CGL/Retail_Stores.webp`,
    title: "Professional Service Providers",
  },
  "Technology and IT Professionals": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAndO/Technology.webp`,
    title: "Technology and IT Professionals",
  },
  "Healthcare Providers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAndO/Healthcare.webp`,
    title: "Healthcare Providers",
  },
  "Financial Advisors": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAndO/Financial.webp`,
    title: "Financial Advisors",
  },
  "Real Estate Agents and Brokers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/EAndO/Real_Estate.webp`,
    title: "Real Estate Agents and Brokers",
  },
};

export const all_you_need_to_know = {
  heading: "What does Professional Indemnity Insurance <span>cover and exclude?</span>",
  coverages: [
    {
      title: "Court Attendance Fees",
      description:
        "Cover losses for attending court due to an E&O lawsuit, including lawyer's fees, travel expenses, and lost wage",
    },
    {
      title: "Error in Service",
      description:
        "If an employee makes an error while providing a service, then E&O insurance covers the resulting claims.",
    },
    {
      title: "Loss of Documents",
      description:
        "In case of a lawsuit alleging loss or destruction of important documents, this policy will cover the legal and claim charges.",
    },
    {
      title: "Employee Dishonesty",
      description:
        "Protect your business from third-party claims resulting from frauds or dishonest acts conducted by your employees. E&O Insurance covers investigation costs, legal fees, and damages caused by their actions.",
    },
    {
      title: "Automatic Subsidiary Coverage",
      description:
        "New or acquired subsidiaries will be seamlessly incorporated into the policy with minimal paperwork, provided the acquired company is no more than one-fourth the size of the implementing company.",
    },
    {
      title: "Mitigation Costs",
      description:
        "In case of errors and omissions, you might need to take steps to reduce or prevent further damage or loss. The policy covers costs for repairs, replacements, and related expenses.",
    },
    {
      title: "Legal Representation Costs",
      description:
        "This Insurance protects you from the financial burden of legal expenses in lawsuits. It ensures support during court cases or regulatory negotiations, covering legal fees and settlement costs.",
    },
    {
      title: "Undelivered services",
      description:
        "E&O Insurance protects against claims arising from not delivering services as agreed in the contract. For example, if a software firm fails to deliver a project on time for clients as promised in the contract.",
    },
    {
      title: "Infringement",
      description:
        "It also protects against inadvertent breaches of written contracts, such as violations of intellectual property rights, original creations, brand identity, or copying others' work.",
    },
  ],
  exclusion: [
    {
      title: "Malicious Acts & Intentional Wrongdoing",
      description:
        "This insurance doesn't cover losses from intentional wrongdoing like lying (misrepresentation), stealing (theft), or cheating (fraud). These acts are considered intentional or malicious, knowing they could cause harm.",
    },
    {
      title: "Directors & Officers (D&O) Claims",
      description:
        "Errors and Omissions Insurance does not cover claims for breaches of fiduciary duty, mismanagement, or other wrongful acts by your company's directors and officers.",
    },
    {
      title: "Employee Illness or Injury",
      description:
        "Errors and Omissions Insurance policy does not cover claims for employee bodily injury or illness. You may need a Workers' Compensation insurance policy to ensure protection against these types of claims.",
    },
    {
      title: "Cyber Threats",
      description:
        "Errors and Omissions Insurance doesn't cover claims from cyber risks like data breaches and cyber-attacks. This is covered separately when you purchase Cyber insurance.",
    },
    {
      title: "Fines & Contractual Penalties",
      description:
        "This policy does not cover claims for fines, penalties from courts or government agencies, or losses due to breaches of contracts or negligence by the insured.",
    },
    {
      title: "Bodily Injury to Third Parties",
      description:
        "Errors and Omissions Insurance policy does not cover claims for bodily injury by third parties due to alleged or actual negligence while providing your business services.",
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Professional Indemnity Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "If a client files a lawsuit that your professional services were performed negligently",
    },
    {
      text: "Failure to meet the terms of a contract, causing them financial harm",
    },
    {
      text: "If a client alleges that you misrepresented your services or provided false information",
    },
    { text: "Lawsuits related to your professional services" },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Sportskeeda@4x.webp`,
    width: "153",
    height: "18",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Clevertap@4x.webp`,
    width: "87",
    height: "32",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Iorta@4x.webp`,
    width: "70",
    height: "24",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Quickwork@4x.webp`,
    width: "95",
    height: "20",
  },
];
