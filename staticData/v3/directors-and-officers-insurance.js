import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Directors and Officers (D&O) Insurance?",
  description:
    "Director’s and Officer’s (D&O) Insurance protects your company’s directors and decision-makers from the costs arising from legal liabilities. It means your company and your leaders are protected from the costs arising legal liabilities like ransomware, bail and bond cost, public liability cost.",
};

export const who_needs = {
  heading: "Who needs Directors and Officers Liability Insurance cover?",
  whoCard: [
    {
      id: "wC1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TELECOM.webp`,
      title: "TELECOM",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "wC2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "MANUFACTURING",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "wC3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/RETAIL.webp`,
      title: "RETAIL",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "wC4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/BFSI.webp`,
      title: "BFSI",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "wC5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/LOGISTICS.webp`,
      title: "LOGISTICS",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
    {
      id: "wC6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SERVICE.webp`,
      title: "SERVICE",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Directors and Officers liability insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Regulatory Compliance",
      description:
        "Fulfils the requirements of investors, stakeholders, and regulatory bodies who mandate D&O Insurance for doing business.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Financial Security",
      description:
        "Directors & Officers Insurance ensures that legal defence costs and potential settlements or judgments are covered, maintaining the financial stability of the company.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Investor Confidence",
      description:
        "Provides assurance to investors that the company's leadership is protected, enhancing overall investor confidence.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Legal Safeguards",
      description:
        "Shields directors, officers, and decision-makers from personal financial loss due to legal actions arising from their decisions.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Decision Confidence",
      description:
        "Fulfil the requirements of investors, stakeholders, and regulatory bodies who mandate D&O Insurance for doing business.",
    },
  ],
};

export const useCases = {
  "Managing Director": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/DAndO/managingDirector.webp`,
    title: "Managing Director",
  },
  "Department Head": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/DAndO/departmentHead.webp`,
    title: "Department Head",
  },
  Managers: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/DAndO/managers.webp`,
    title: "Managers",
  },
  Chairperson: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/DAndO/chairperson.webp`,
    title: "Chairperson",
  },
  "C-Suite Employee": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/DAndO/cSuiteEmployee.webp`,
    title: "C-Suite Employee",
  },
};

export const all_you_need_to_know = {
  heading:
    "What does Directors and Officers Insurance <span>cover and exclude?</span>",
  coverages: [
    {
      title: "Legal Fees or Defence Costs",
      description:
        "D&O Insurance covers legal expenses to defend lawsuits, regulatory investigations, and related proceedings. This includes attorney fees, court costs, and associated expenses to legal counsel.",
    },
    {
      title: "Bail Bond Expenses",
      description:
        "D&O Insurance covers bail and bond costs for directors and officers facing work-related criminal charges, helping them secure release before trial.",
    },
    {
      title: "Out-of-Court Settlements",
      description:
        "Settlement costs are covered, contingent on D&O Insurance policy terms. Personal assets are shielded from the financial repercussions of settling claims and potential liabilities.",
    },
    {
      title: "Investigation Costs",
      description:
        "D&O Insurance covers reasonable expenses incurred by insured individuals, to perform the necessary investigations to create reports for their trail.",
    },
    {
      title: "Managing Public Relation",
      description:
        "Helps manage public relations and costs associated with protecting the company's reputation when directors or officers face allegations due to their work.",
    },
    {
      title: "Kidnap and ransom cost",
      description:
        "D&O Insurance covers costs associated with kidnapping and ransom of an insured person by force or fraud.",
    },
    {
      title: "Extradition cover",
      description:
        "Extradition cover in D&O Insurance provides protection for legal expenses when a director or officer faces extradition to another jurisdiction due to criminal charges linked to their managerial responsibilities.",
    },
    {
      title: "Self-reporting expenses cover",
      description:
        "Protects against financial liabilities arising from reporting a claim to relevant authorities, judiciary, or government entities. D&O Insurance includes legal costs and related expenses.",
    },
    {
      title: "Additional Limit for Non-executive Directors and Officers",
      description:
        "With this add-on D&O Insurance cover, you get an extra layer of protection added to the overall coverage limit for non-executive directors and officers of a company.",
    },
  ],
  exclusion: [
    {
      title: "Office of Foreign Assets Control Sanction Clause",
      description:
        "The Office of Foreign Assets Control is a US Treasury Department agency responsible for enforcing economic and trade sanctions. D&O Insurance policy doesn’t cover claims related to OFAC sanctions for directors or officers.",
    },
    {
      title: "Financial Insolvency",
      description:
        "Financial insolvency occurs when a company or individual cannot pay debts as they come due. D&O Insurance claims related to financial insolvency are not covered under this policy.",
    },
    {
      title: "Bribes and Commission",
      description:
        "The Directors & Officers Insurance policy does not cover claims and losses resulting from bribes and commissions",
    },
    {
      title: "Money Laundering",
      description:
        "Money laundering is the process criminals use to conceal the illegal origin of their income. D&O Insurance claims related to money laundering aren't covered under this policy for directors or officers.",
    },
    {
      title: "Future Offering of Securities (IPO)",
      description:
        "D&O Insurance excludes excludes claims or losses related to initial public offerings (IPOs) of securities. If a claim is IPO-related, directors or officers won't be covered under this policy.",
    },
    {
      title: "War",
      description:
        "If a claim arises against a director or officer due to events related to war, they won't be covered under D&O Insurance.",
    },
    {
      title: "E-smoking Device",
      description:
        "This refers to the exclusion of claims or losses associated with electronic smoking devices or e-cigarettes. Such claims won't be covered under D&O Insurance.",
    },
    {
      title: "Opioids and Narcotics",
      description:
        "Opioids are pain-relieving drugs, while narcotics like cocaine and heroin are also pain relievers. D&O Insurance claims involving opioids or narcotics decisions aren't covered under this policy for directors or officers.",
    },
    {
      title: "Product Liability",
      description:
        "This D&O Insurance clause excludes claims or losses related to product liability, the legal responsibility of manufacturers, distributors, and sellers for harm caused by their products. Directors or officers won't be covered for such claims.",
    },
    {
      title: "Employee Retirement Income Security Act (ERISA)",
      description:
        "The ERISA of 1974 sets standards for pension plans under U.S. federal tax and labour laws. D&O Insurance claims related to ERISA won't be covered under this policy for directors or officers.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Directors & Officers Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "Allegations of sexual harassment, discrimination, and other employment",
    },
    {
      text: "If there are errors in financial reporting or other disclosures made by the company.",
    },
    {
      text: "Misuse or misrepresentation of data to investors or stakeholders.",
    },
    {
      text: "If accused of not acting in the best interests of the company or its shareholders.",
    },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Deserv@4x.webp`,
    width: "69",
    height: "15",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Saveo@4x.webp`,
    width: "60",
    height: "19",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Appstars_Applications@4x.webp`,
    width: "19",
    height: "20",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Sportskeeda@4x.webp`,
    width: "155",
    height: "20",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/TrulyMadly@4x.webp`,
    width: "81",
    height: "20",
  },
];
