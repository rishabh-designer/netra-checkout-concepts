import { NEXT_IMAGE_BASE_URL } from "@/utils";
import productStyle from "@/assets/css/product.module.css";

export const FeatureListContractor = [
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/insuranceCoverageIcon.svg`,
    subTitle: ` Insurance coverage is applicable for civil
        engineering projects where the value of civil
        works is more than 50% of the total contract
        value.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/operatesIcon.svg`,
    subTitle: `It operates during storage,
        erection/construction till completion.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/lossDamageIcon.svg`,
    subTitle: `Loss, damage, or destruction of property
        incurred due to any cause other than those
        excluded in the policy is covered.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/constructionFirmIcon.svg`,
    subTitle: ` It is widely demanded by construction firms and
        financiers involved in construction projects.`,
  },
];

export const tabsContractorAllRisk = [" Coverages", "Exclusions"];
export const tabListContractorAllRisk = [
  {
    description: ` Here are the common elements that are typically
        covered in a CAR policy in India`,
    items: [
      {
        itemsTitle: "Construction Material Damage",
        itemDescription: `It provides protection from physical loss or
                damage to construction materials and equipment
                used in the construction process due to a covered
                peril. It may also cover the cost of demolition
                and removal of damaged materials and cleanup of
                debris.`,
      },
      {
        itemsTitle: "Third-party Liability",
        itemDescription: `Under this policy, the insured is protected from
                legal liability for accidental damage or loss to a
                third party's property arising from construction
                work. It also covers the legal liability for
                non-fatal and fatal injuries caused to a third
                person due to the construction of the property`,
      },
      {
        itemsTitle: "Negligence and Human Errors",
        itemDescription: `CAR insurance policies often include coverage for
                loss originating from negligence and errors in the
                design, planning, or supervision of the
                construction project. If negligence or human
                errors result in third-party injuries or property
                damage, a CAR insurance policy may provide
                coverage for liability claims as well. This
                includes legal defense costs and any settlements
                or judgments against the insured party due to
                their negligence or errors.`,
      },
      {
        itemsTitle: "Water Damage",
        itemDescription: `A CAR insurance policy typically covers accidental
                water damage that occurs during the construction
                process. The policy may provide coverage for the
                resulting damage to the insured property or
                construction materials. It may also cover loss or
                damage arising from the entry of water into the
                construction site or the insured property due to
                heavy rainfall, storms, or other external factors.`,
      },
      {
        itemsTitle: "Collapse",
        itemDescription: `A CAR insurance policy covers both partial and
                total collapse of the insured structure during the
                construction phase. The policy will provide
                coverage for the repair or reconstruction costs
                associated with the collapse, up to the policy
                limits and deductibles.`,
      },
      {
        itemsTitle: "Faults in Construction",
        itemDescription: `This coverage can be provided as an extension or
                add-on cover. If a fault occurs due to design or
                engineering errors, resulting in damage or loss, a
                CAR insurance policy may provide coverage.`,
      },
      {
        itemsTitle: "Fire, Explosion, Lightning, and Aircraft Damage",
        itemDescription: `This cover refers to the protection provided for
                losses or damage that occur at the construction
                site, because of these specific perils. It
                includes damage to the construction site,
                materials, equipment, and structures due to
                fire-related incidents and explosions. This may be
                caused by factors such as gas leaks and chemical
                reactions, damage due to lightning-induced fires,
                electrical surges, and incidents where aircraft
                collide with the construction site, equipment, or
                structures, causing damage or destruction. The
                policy will cover the cost of repairing or
                replacing the damaged property.`,
      },
      {
        itemsTitle: `Storms, Floods, Cyclones, Earthquakes, and Allied
                Perils`,
        itemDescription: `A CAR insurance policy generally covers losses or
                damages to the construction site, materials,
                equipment, or structures resulting from storms,
                overflowing rivers, heavy rainfall, or other
                flood-related events, cyclonic events, tremors,
                other earthquake-related factors, and other
                related perils. It may also provide coverage for
                the cost of repairs, reconstruction, or
                replacement necessitated by the covered perils
                mentioned above.`,
      },
    ],
    addOnCoverage: {
      title: "Add-on Coverage",
      orderList: [
        `Fire and allied perils`,
        `Collapse`,
        `Earthquake, shock, and fire`,
        `Faults in construction`,
        `Storms, floods, cyclones, and tempests`,
        `Negligence and human errors`,
        `Water damage`,
      ],
    },
  },
  {
    description: `Here are some common exclusions typically found in
    contractors all risk insurance policies in India:`,
    orderList: [
      `Nuclear threats, war, or war-like activity`,
      `Partial/total cessation of work`,
      `A willful act or willful negligence of the insured`,
      `Defective material or bad workmanship`,
      `Contractual liabilities`,
      `Normal wear and tear`,
      `Loss or damage due to faulty design`,
      `Damage caused by terrorism`,
    ],
  },
];

export const FAQContractorAllRiskInsurance = {
  title: "About Contractor’s All Risk Policy",
  faqList: [
    {
      question: "Who can purchase the contractor’s all risk insurance?",
      answer: [
        <>
          <span>
            Contractor's All Risk insurance is available to everyone engaged in
            the construction industry, including:
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Purchaser or owner</li>
            <li>Contractors</li>
            <li>Companies that are funding the project</li>
            <li>
              Companies hired to execute the work, including subcontractors
            </li>
          </ul>
        </>,
      ],
    },
    {
      question:
        "What is the method of calculating risk used by insurance companies?",
      answer:
        "An insurance company examines several aspects while calculating risks and quoting the premium for the contractor's all risk insurance policy. These criteria include the scope, location, cost, and time frame for the construction work.",
    },
    {
      question: "How do I claim a contractor's all risk policy?",
      answer: [
        <>
          <span>
            To file a claim under the contractor's all risk policy, please
            follow the steps below:
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>
              Inform your broker right away to report the damage/loss. He will
              assist you in the entire claim settlement process.
            </li>
            <li>
              Following phone notification, the insurer must be notified in
              writing of the damage or incidence of a loss. The severity of
              property damage must be included in the written notification.
            </li>
            <li>
              If the loss or damage is the result of a burglary or theft, the
              insured should notify the police immediately.
            </li>
            <li>The insurer sends a surveyor to conduct the survey.</li>
            <li>
              The insured must now submit the completed claim form together with
              the accompanying documentation to the insurance company.
            </li>
          </ul>
          <span className="mt-3 d-block">
            The following documents may be required-
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>
              The written statement of the claim, with information on the loss
              or damage to the property.
            </li>
            <li>Technical damage report for machine claims.</li>
            <li>Purchase invoices or delivery receipts.</li>
            <li>A police report, if filed.</li>
            <li>Estimate for repair or replacement.</li>
          </ul>
        </>,
      ],
    },
    {
      question: "Is it mandatory for contractors to have an all risk policy?",
      answer:
        "Though there is no specific law or regulation that mandates contractors to have an All Risk Insurance (CAR insurance) policy, in various cases the financier and the project assigner do ask the contractor to have a CAR policy in place before the project work inception. So, it is often recommended that contractors obtain CAR insurance. Construction projects involve various risks, including damage to the site, materials, and third-party liabilities. It can provide financial protection to the contractor in the event of accidents, natural disasters, theft, or other unforeseen circumstances during the construction process.",
    },
    {
      question: "Why is the contractor all risk policy important?",
      answer: [
        <>
          <span>
            Construction projects involve significant investments in materials,
            equipment, and labor. The CAR policy provides financial protection
            to contractors and project owners by covering the potential losses
            or damages that can occur during the construction phase. It helps
            mitigate the financial risks associated with accidents, natural
            disasters, theft, vandalism, and other unforeseen events. Thus, this
            policy can provide contractors with peace of mind, knowing that
            their project is protected in the event of an accident or damage.
            This can help contractors to focus on their work and avoid worrying
            about the financial implications of such incidents.
          </span>
          <span className="mt-3 d-block">
            Many clients may require contractors to have a CAR policy in place
            before they will award a contract. This is because they want to
            ensure that their project is protected in the event of an accident
            or damage.
          </span>
        </>,
      ],
    },
    {
      question:
        "What does a cross liability mean in a contractor's all risk policy?",
      answer:
        "In a contractor's all risk (CAR) insurance policy, a 'cross liability' provision is a key feature that addresses the potential legal liability of different parties involved in a construction project. It ensures that each party is individually protected against claims made by other parties covered under the same policy.",
    },
    {
      question: "What is covered in the contractor's all risk policy?",
      answer: [
        <>
          <span>
            Here are the common elements that are typically covered in a CAR
            policy in India-
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Construction material damage</li>
            <li>Third-party liability</li>
            <li>Fire and allied perils</li>
            <li>Collapse</li>
            <li>Faults in construction</li>
            <li>Negligence and human errors</li>
            <li>Earthquake</li>
            <li>Water damage</li>
            <li>Storms, floods, cyclones, and tempests</li>
          </ul>
        </>,
      ],
    },
    {
      question:
        "In which risks does the contractor's all risk policy not apply?",
      answer: [
        <>
          <span>
            The contractor's all risk policy (CAR) does not typically apply to
            the following risks. However, some of these perils can be covered
            under certain conditions with an additional premium.
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>
              Nuclear risks like nuclear radiation or other nuclear incidents.
            </li>
            <li>
              War risks like damage caused by war, invasion, acts of foreign
              enemy, terrorism, etc
            </li>
            <li>Damage caused by pollution or contamination.</li>
            <li>Fines or penalties imposed by law.</li>
            <li>Professional errors or omissions.</li>
          </ul>
        </>,
      ],
    },
    {
      question: "Is theft covered under the contractor’s all risk policy?",
      answer:
        "Yes. The contractor’s all risk policy covers theft that may happen in the project or construction site.",
    },
  ],
};
