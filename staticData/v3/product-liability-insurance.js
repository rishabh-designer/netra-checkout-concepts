import CostEfficientlyIcon from "@/component/v3/Icons/CostEfficientlyIcon";
import CredibilityAndTrustIcon from "@/component/v3/Icons/CredibilityAndTrustIcon";
import DamageExpensesIcon from "@/component/v3/Icons/DamageExpensesIcon";
import InjuryClaimsIcon from "@/component/v3/Icons/InjuryClaimsIcon";
import RiskManagementIcon from "@/component/v3/Icons/RiskManagementIcon";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const what_is = {
  title: "What is Product Liability Insurance?",
  description:
    "Product Liability Insurance defends against defects, design flaws, or inadequate warning labels for misuse by consumers. It covers legal costs and settlements, safeguarding your business reputation. This Product Liability Insurance coverage is crucial for maintaining operations and expanding your product range with confidence.",
};

export const who_needs = {
  heading: "Who needs Product Liability Insurance cover?",
  whoCard: [
    {
      id: "pL2",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/EXPORTS.webp`,
      title: "Exporters",
      annualTurnover: "₹0 Cr-₹3,000 Cr",
    },
    {
      id: "pL3",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/MANUFACTURING.webp`,
      title: "Manufacturing",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "pL4",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/FMCG.webp`,
      title: "FMCG",
      annualTurnover: "₹0 Cr-₹300 Cr",
    },
    {
      id: "pL5",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/PHARMA.webp`,
      title: "Pharma",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
    {
      id: "pL6",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/AUTOMOTIVE.webp`,
      title: "Automotive",
      annualTurnover: "₹0 Cr-₹1,000 Cr",
    },
    {
      id: "pL7",
      imgSrc: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductWhoNeeds/ELECTRONICS.webp`,
      title: "Electronics",
      annualTurnover: "₹0 Cr-₹100 Cr",
    },
  ],
};

export const why_do_you_need = {
  heading: "Why do you need Product Liability Insurance?",
  list: [
    {
      icon: <CostEfficientlyIcon />,
      title: "Protects from injury claims",
      description:
        "Shields against claims alleging bodily harm caused by your products.",
    },
    {
      icon: <InjuryClaimsIcon />,
      title: "Defends against lawsuits",
      description:
        "Covers legal expenses if sued over product defects or failures.",
    },
    {
      icon: <DamageExpensesIcon />,
      title: "Safeguards your reputation",
      description:
        "Ensures prompt resolution of issues, preserving trust and brand image.",
    },
    {
      icon: <CredibilityAndTrustIcon />,
      title: "Secures your finances",
      description:
        "Covers settlements and judgments, preventing financial strain or bankruptcy.",
    },
    {
      icon: <RiskManagementIcon />,
      title: "Mitigates Recall Expenses",
      description:
        "Covers the costs associated with product recalls, including notification, shipping, and disposal.",
    },
  ],
};
export const useCases = {
  "Manufacturers & Distributors": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Product/Manufacturers.webp`,
  },
  "Retailers & Wholesalers": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Product/RETAIL.webp`,
  },
  "Businesses with Rapid Innovation": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Product/Businesses.webp`,
  },
  "Importers/Exporters": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Product/Importers.webp`,
  },
  "Businesses Selling Physical Products": {
    image: `https://${NEXT_IMAGE_BASE_URL}/v3/ProductUseCases/Product/Selling.webp`,
  },
};

export const all_you_need_to_know = {
  heading: "What does Product Liability Insurance <span>cover and exclude?",
  coverages: [
    {
      title: "Product injury",
      description:
        "This Product Liability Insurance coverage extends to attorney fees, settlements, and court judgments, addressing issues such as design flaws, manufacturing defects, inadequate warnings, and injuries caused by product use.",
    },
    {
      title: "Product-related property damage",
      description:
        "Product Liability Insurance shields your business if a product you sell or manufacture causes damage to a customer's property, whether from defects or errors in the instruction manual.",
    },
    {
      title: "Product-related illness",
      description:
        "Product Liability Insurance provides coverage for illnesses resulting from products sold or manufactured by your business, such as expired food or allergenic beauty products.",
    },
    {
      title: "Products causing wrongful death",
      description:
        "Product Liability Insurance addresses lawsuits, burial expenses, and other costs associated with customer death resulting from your product.",
    },
    {
      title: "Legal representation costs",
      description:
        "This includes covering costs for providing documentation or information to investigators regarding product-related issues.",
    },
    {
      title: "Public relations costs",
      description:
        "It reimburses expenses incurred in managing and mitigating negative company reputation stemming from product-related allegations.",
    },
    {
      title: "Court attendance costs",
      description:
        "Product Liability Insurance provides coverage for reasonable costs and expenses associated with attending court proceedings, hearings, trials, and depositions related to defending product-related claims.",
    },
    {
      title: "Crisis communication costs",
      description:
        "Product Liability Insurance covers costs for hiring public relations or crisis management firms to advise on public communication strategies related to product claims, lawsuits, or allegations.",
    },
  ],
  exclusion: [
    {
      title: "Product guarantee",
      description:
        "Product Insurance coverage does not apply if the policyholder explicitly warrants or guarantees product performance or quality to customers. Claims resulting from product failures due to unmet standards are not covered.",
    },
    {
      title: "Repairing/Refurbishing costs",
      description:
        "If the insured's product harms someone or damages property due to a defect, the policy may cover compensation costs. However, Product Insurance generally excludes repair or refurbishment expenses for the defective product itself.",
    },
    {
      title: "Financial losses from loss of market share/goodwill",
      description:
        "This exclusion applies to losses resulting from decreased market share or goodwill due to product harm, as they are considered indirect damages not covered by the policy.",
    },
    {
      title:
        "Willful manufacturing/distributing of defective/dangerous products",
      description:
        "Product Liability Insurance policy does not cover losses resulting from willful or intentional misconduct by the insured, including claims for bodily injury, property damage, or harm caused by defective products.",
    },
    {
      title: "Injuries sustained while manufacturing the product",
      description:
        "Product Liability Insurance policy excludes coverage for injuries sustained by insured employees during product manufacturing, as these are typically covered under workers' compensation insurance policies.",
    },
    {
      title: "Technology product claims",
      description:
        "Product Liability Insurance policy excludes losses related to technology products, including intellectual property claims or performance failures, due to their complexity and reliance on advanced technologies.",
    },
  ],
};



export const when_can_claim = {
  title: "When can I Claim?",
  description:
    "A claim under Product Liability Insurance can be registered in the below circumstances:",
  list: [
    { text: " Defective design, manufacturing, or inadequate warnings." },
    { text: "Property Damage caused by the insured product's defect." },
    { text: "Bodily Injury resulting from the insured product's defect." },
    {
      text: "Legal Defence, or Costs for lawsuits related to product defects.",
    },
  ],
};

// Adroit	Omori	Comsyn	Dieselship	Youzentech
export const clients = [
  {
    id: "c1",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Adroit@4x.webp`,
    width: "85",
    height: "20",
  },
  {
    id: "c2",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Omori@4x.webp`,
    width: "37",
    height: "36",
  },
  {
    id: "c3",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Comsyn@4x.webp`,
    width: "140",
    height: "16",
  },
  {
    id: "c4",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Dieselship@4x.webp`,
    width: "101",
    height: "16",
  },
  {
    id: "c5",
    img: `https://${NEXT_IMAGE_BASE_URL}/v3/ClientIcons/Youzentech@4x.webp`,
    width: "101",
    height: "14",
  },
];
