import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Workmen Compensation Insurance?",
  description:
    "Workmen Compensation Insurance covers the legal liabilities of businesses by providing financial compensation to workers for occupational injuries or illnesses. It offers complete financial support to workers, including coverage for medical expenses, legal expenses, rehabilitation, and lost wages due to temporary or permanent disability resulting from workplace incidents.",
};

export const who_needs = {
  heading: "Who needs Workmen Compensation Insurance cover?",
  whoCard: [
    {
      id: "wC1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ENERGY.webp`,
      title: "Energy",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "wC2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "wC3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/DEVELOPERS.webp`,
      title: "Developers",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "wC4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CONTRACTORS.webp`,
      title: "Contractor",
      annualTurnover: "₹0 Cr-₹700 Cr",
    },
    {
      id: "wC5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SERVICE.webp`,
      title: "Services",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "wC6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/CIVIL_ENGINEERING.webp`,
      title: "Civil Engineering",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Workmen Compensation Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Financial Protection",
      description:
        "Provides financial support for businesses against claims from employees injured during work-related activities.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Medical Support",
      description:
        "Covers medical expenses and rehabilitation costs for employees who suffer work-related injuries or illnesses.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Compensate your Workers",
      description:
        "Ensures workers receive compensation for lost wages due to injuries sustained on the job.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Legal Aid",
      description:
        "Covers legal fees to protect your business during lawsuits from workers.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Legal Compliance",
      description:
        "Comply with legal requirements, avoiding penalties and ensuring the business operates within regulatory frameworks.",
    },
  ],
};
export const useCases = {
  "Employers in High-Risk Industries": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/WC/Employers.webp`,
  },
  "Contractors and Subcontractors": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/WC/CONTRACTORS.webp`,
  },
  SMEs: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/WC/SMEs.webp`,
  },
  "Service-Based Businesses": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/WC/Service.webp`,
  },
  "Public Sector Organizations": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/WC/Public.webp`,
  },
};

export const all_you_need_to_know = {
  heading:
    "What does Workmen Compensation Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Medical Expenses",
      description:
        "WC Policy covers the cost of medical treatments, hospital stays, surgeries, and medications required due to a workplace injury or illness.",
    },
    {
      title: "Disability Benefits",
      description:
        "Provides financial compensation for employees who are temporarily or permanently disabled and unable to work due to a job-related injury or illness.",
    },
    {
      title: "Rehabilitation Costs",
      description:
        "WC Policy covers expenses for physical therapy, vocational rehabilitation, and other necessary treatments to help injured workers recover and return to work.",
    },
    {
      title: "Lost Wages",
      description:
        "Compensates employees for a portion of their lost wages while they are recovering from a work-related injury or illness.",
    },
    {
      title: "Death Benefits",
      description:
        "Provides financial support to the dependents or beneficiaries of an employee who dies as a result of a work-related accident or illness.",
    },
    {
      title: "Employer’s Liability",
      description:
        "WC Policy covers legal costs and settlements if a worker sues the business owner for negligence leading to a workplace injury.",
    },
    {
      title: "Occupational Illnesses",
      description:
        "Covers medical and related expenses for diseases or illnesses contracted as a direct result of employment conditions.",
    },
    {
      title: "Permanent Total Disability",
      description:
        "Offers lifetime financial support to employees who suffer injuries that completely prevent them from ever working again.",
    },
    {
      title: "Temporary Partial Disability",
      description:
        "Provides compensation for workers who can only perform limited duties or reduced hours temporarily due to a workplace injury.",
    },
    {
      title: "Legal Fees",
      description:
        "WC Policy covers the cost of legal defense in the event of lawsuits filed by workers for compensation claims.",
    },
  ],
  exclusion: [
    {
      title: "Self-Inflicted Injuries",
      description:
        "Injuries that a worker deliberately inflicts upon themselves are not covered.",
    },
    {
      title: "Intentional Misconduct",
      description:
        "Excludes coverage for injuries resulting from the worker’s intentional actions or gross negligence.",
    },
    {
      title: "Off-Duty Injuries",
      description:
        "Injuries that occur outside of work hours or off the business’s premises are not covered.",
    },
    {
      title: "Violation of Law",
      description:
        "Excludes injuries sustained while the employee is engaged in illegal activities or violating workplace policies.",
    },
    {
      title: "Non-Work Related Illnesses",
      description:
        "Illnesses or health conditions not directly caused by employment are not covered under the policy.",
    },
    {
      title: "Third-Party Claims",
      description:
        "Injuries caused by third parties, not related to the workplace, are excluded from coverage.",
    },
    {
      title: "Mental Health Conditions",
      description:
        "Stress and mental health issues unrelated to a physical workplace injury are typically not covered.",
    },
    {
      title: "Substance Abuse",
      description:
        "Excludes coverage for injuries incurred while the employee was under the influence of drugs or alcohol.",
    },
    {
      title: "Failure to Report Timely",
      description:
        "Injuries not reported within a specified time frame may be excluded from coverage.",
    },
    {
      title: "Pre-Existing Conditions",
      description:
        "Aggravation of pre-existing medical conditions not directly caused by the current job are usually excluded.",
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Workmen Compensation Insurance can be registered in the below circumstances:",
  list: [
    {
      text: "If a worker sustains injuries while performing their job duties.",
    },
    {
      text: "When a worker develops an illness directly related to their job.",
    },
    {
      text: "If a worker suffers a permanent partial or total disability as a result of a work-related injury.",
    },
    { text: "Legal action related work-related injury or illness." },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Rama@4x.webp`,
    width: "63",
    height: "32",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/KamAvida@4x.webp`,
    width: "92",
    height: "32",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/KraftPowercon@4x.webp`,
    width: "78",
    height: "32",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/HRCommercial@4x.webp`,
    width: "23",
    height: "32",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/GodrejKober@4x.webp`,
    width: "112",
    height: "32",
  },
  {
    id: "c6",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/GAIL@4x.webp`,
    width: "43",
    height: "32",
  },
];
