import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Group Health Insurance?",
  description:
    "Group Health Insurance is a comprehensive policy that covers a specific group, usually employees of a company, including their families. It provides financial security during medical emergencies and other medical benefits.",
};

export const who_needs = {
  heading: "Who needs Group Health Insurance cover?",
  whoCard: [
    {
      id: "gHI1",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/TELECOM.webp`,
      title: "IT/ITES/Telecom",
      annualTurnover: "₹0 Cr-₹500 Cr",
    },
    {
      id: "gHI2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "gHI3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/E-COMMERCE.webp`,
      title: "Ecommerce",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "gHI4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/BFSI.webp`,
      title: "BFSI",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "gHI5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/LOGISTICS.webp`,
      title: "Logistics",
      annualTurnover: "₹0 Cr-₹200 Cr",
    },
    {
      id: "gHI6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/SERVICE.webp`,
      title: "Services",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Group Health Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Employee Health Coverage",
      description:
        "Ensures medical care for employees and their families, promoting well-being and morale.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Cost Management",
      description:
        "Controls healthcare expenses with negotiated rates and pooled risk among group members.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Employee Satisfaction",
      description:
        " Boosts employee satisfaction by offering peace of mind and a sense of security regarding healthcare needs.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Competitive Advantage",
      description:
        "Attracts and retains skilled talent through comprehensive employee benefits packages.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Financial Security",
      description:
        "Provides financial protection against unexpected healthcare costs, reducing financial strain on employees.",
    },
  ],
};

export const useCases = {
  Employees: {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GHI/Resources.webp`,
  },
  "Human Resources Manager": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/GHI/Employees.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Group Health Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Hospitalisation Coverage",
      description:
        "Pays for medical expenses incurred during hospital stays, including room charges, surgeries, and medications.",
    },
    {
      title: "Outpatient Expenses",
      description:
        "Group Health Insurance covers expenses for consultations, diagnostic tests, and treatments received outside of hospitalisation.",
    },
    {
      title: "Maternity Benefit",
      description:
        "Includes coverage for prenatal care, childbirth, and postnatal care for both mother and newborn.",
    },
    {
      title: "Preventive Care",
      description:
        "Covers routine check-ups, vaccinations, and screenings to prevent illnesses and promote overall health.",
    },
    {
      title: "Mental Health Services",
      description:
        "Group Health Insurance includes coverage for counselling, therapy, and treatment of mental health conditions.",
    },
    {
      title: "Daycare procedures",
      description:
        "Group Health Insurance covers medical procedures that do not require 24-hour hospitalisation.",
    },
    {
      title: "Ambulance Services",
      description:
        "Covers expenses related to emergency ambulance transportation to a medical facility.",
    },
  ],
  exclusion: [
    {
      title: "Cosmetic Procedures",
      description:
        "Group Health Insurance excludes coverage for elective or cosmetic treatments not deemed medically necessary.",
    },
    {
      title: "Pre-existing Conditions",
      description:
        "Excludes coverage for medical conditions existing before the start of the insurance policy.",
    },
    {
      title: "Alternative Therapies",
      description:
        "Group Health Insurance excludes coverage for alternative or complementary therapies not recognised under standard medical practices.",
    },
    {
      title: "Injuries from Hazardous Activities",
      description:
        "Does not cover medical expenses resulting from injuries sustained during hazardous or extreme sports activities.",
    },
    {
      title: "Non-Medical Expenses",
      description:
        "Excludes non-medical expenses such as travel costs or accommodations during medical treatments.",
    },
    {
      title: "Self-Inflicted Injuries",
      description:
        "Does not cover injuries or illnesses resulting from attempted suicide or intentional self-harm.",
    },
    {
      title: "War and Terrorism",
      description:
        "Group Health Insurance excludes medical expenses resulting from acts of war, terrorism, or civil unrest.",
    },
  ],
};

export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Group Health Insurance can be registered in the below circumstances:",
  list: [
    { text: "When an employee is is hospitalised due to a medical emergency" },
    { text: "When an ambulance is used to take an employee to the hospital" },
    { text: "If an employee goes through medical test for diagnosis" },
    { text: "When an employee wants to seek therapy and counselling" },
  ],
};

export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Panasonic@4x.webp`,
    width: "91",
    height: "16",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/SamosaParty@4x.webp`,
    width: "32",
    height: "32",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Finbox@4x.webp`,
    width: "108",
    height: "24",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/FamApp@4x.webp`,
    width: "63",
    height: "24",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Pagarbook@4x.webp`,
    width: "112",
    height: "24",
  },
];

export const blogList = [
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2023/07/66.jpg",
    title: "Diseases Covered Under Health Insurance Plans",
    description:
      "In a world where health uncertainties can arise unexpectedly, having a comprehensive health insurance plan is crucial for individuals and families. In India, with its diverse healthcare landscape and increasing medical costs, understanding the diseases covered under health insurance plans becomes paramount.",
    date: "A year ago",
    readTime: "6 min read",
    url: "https://www.bimakavach.com/blog/diseases-covered-under-health-insurance-plans/",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/04/69.jpg",
    title:
      "Choosing the Perfect Group Health Insurance Plan: 7 Key Factors to Consider",
    description: "",
    date: "4 months ago",
    readTime: "3 min read",
    url: "https://www.bimakavach.com/blog/choosing-the-perfect-group-health-insurance-plan-7-key-factors-to-consider/",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/04/23.jpg",
    title: "5 Benefits of Group Health Insurance for Employers and Employees",
    description: "",
    date: "4 months ago",
    readTime: "3 min read",
    url: "https://www.bimakavach.com/blog/benefits-of-group-health-insurance-for-employers-and-employees",
  },
  {
    imgSrc: "https://www.bimakavach.com/blog/wp-content/uploads/2024/04/18.jpg",
    title:
      "Step-by-step guide: How to seamlessly enroll employees in a group health insurance policy",
    description: "",
    date: "5 months ago",
    readTime: "3 min read",
    url: "https://www.bimakavach.com/blog/step-by-step-guide-to-enroll-employees-in-a-group-health-insurance-policy",
  },
];
