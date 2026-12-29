import { NEXT_IMAGE_BASE_URL } from "@/utils";
import productStyle from "@/assets/css/product.module.css";

export const FeatureListErectionAllRisk = [
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/comprehensiveInsuranceIcon.svg`,
    subTitle: ` It offers comprehensive insurance for the
    erection of projects and provides cover during
    storage, erection, and testing of heavy plant &
    machinery at the insured site.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/coverageYearlyIcon.svg`,
    subTitle: `It provides coverage for the entire period of
    the project rather than on a yearly basis.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/customerFeaturesIcon.svg`,
    subTitle: `Customers can add various features as needed.`,
  },
];

export const tabsErectionAllRisk = [" Coverages", "Exclusions"];

export const tabListErectionAllRisk = [
  {
    description: `Once the first delivery arrives at the project site,
        the insurance coverage called EAR (Erection All
        Risks) starts. It lasts until the testing is
        finished or when the project is handed over to the
        main employer, whichever happens first. Here are
        some common things that are covered by this
        insurance.`,
    items: [
      {
        itemsTitle: ` Storms, Floods, Cyclones, Earthquakes, and Allied
        Perils`,
        itemDescription: `It protects losses or damages that occur because
        of these covered perils during the installation
        period. It includes damage to the construction
        site, materials, equipment, or structures
        resulting from storms, overflowing rivers, heavy
        rainfall, or other flood-related events, cyclonic
        events, tremors, other earthquake-related factors,
        and other related perils.`,
      },
      {
        itemsTitle: "Third-party Liability",
        itemDescription: ` This add-on cover provides protection for legal
        liability related to accidental damage or loss to
        the property of a third person, arising out of the
        erection work of the insured. It also covers the
        legal liability for non-fatal and fatal injuries
        caused to a third person due to the work.`,
      },
      {
        itemsTitle: "Fire, Explosion, Lightning, and Aircraft Damage",
        itemDescription: `This cover refers to the protection provided for
        losses or damages that occur as a result of these
        specific perils during the construction or
        installation period. It includes damage to the
        construction site, materials, equipment, and
        structures due to fire-related incidents and
        explosions. This may be caused by factors such as
        gas leaks and chemical reactions, damage due to
        lightning-induced fires, electrical surges, and
        incidents where aircraft collide with the
        construction site, equipment, or structures,
        causing damage or destruction.`,
      },
      {
        itemsTitle: "Negligence and Human Errors",
        itemDescription: `EAR insurance policies often include coverage for
        loss originating from negligence and errors in the
        design, planning, or supervision of the erection
        work. An EAR insurance policy may also cover
        liability claims in cases of negligence or human
        error resulting in third-party injuries or
        property damage. This includes legal defence costs
        and any settlements or judgments against the
        insured party due to their negligence or errors.`,
      },
      {
        itemsTitle: " Burglary and Theft",
        itemDescription: `This coverage addresses the risk of theft or
        burglary-related incidents that may occur at the
        construction site or involve the insured property.
        It applies to theft incidents involving
        construction materials, equipment, tools,
        machinery, or other valuable items related to the
        project. It also provides coverage for losses or
        damages resulting from burglaries, which involve
        unauthorized entry or forced entry into locked
        premises or storage areas.`,
      },
      {
        itemsTitle: "Faults in the Erection of a Building",
        itemDescription: `This policy covers damage to the construction
        site, materials, equipment, or structures caused
        by riots, demonstrations, protests, or other forms
        of public disturbance. It also includes damage
        resulting from strikes, lockouts, labor disputes,
        or other related events that may affect the
        construction project.`,
      },
      {
        itemsTitle: "Riot & Strike",
        itemDescription: `This coverage covers damage to the construction
        site, materials, equipment, or structures caused
        by riots, demonstrations, protests, or other forms
        of public disturbance. It also includes damage
        resulting from strikes, lockouts, labor disputes,
        or other related events that may affect the
        construction project.`,
      },
    ],
  },
  {
    description: `While the Erection All Risk Policy offers extensive
    coverage, there are certain situations that are
    typically not included in most Erection All Risk
    policies.`,
    orderList: [
      `Loss or damage due to a wilful act or wilful
      negligence`,
      `Cessation of work`,
      `Manufacturing defects`,
      `Consequential loss`,
      `Inventory losses`,
      ` Loss or damage due to nuclear reaction, nuclear
      radiation, or radioactive contamination`,
      `Loss or damage due to war or warlike operations`,
      ` Losses due to normal wear and tear, gradual
      deterioration`,
    ],
  },
];

export const FAQErectionAllRiskInsurance = {
  title: "About Erection All Risk Policy",
  faqList: [
    {
      question: "What is the difference between CAR and EAR Policies?",
      answer: [
        <>
          <span>
            CAR coverage typically protects constructions or contractors from
            all risks and is mostly utilized for the movement of debris and
            concrete building activity. CAR is better suited for civil
            construction projects such as buildings, bridges, roads, and ports.
          </span>
          <span className="mt-3 d-block">
            On the other hand, EAR coverage is taken while installing machinery
            and equipment. EAR is more suited to engineering facilities and
            other construction projects that include erections and
            installations. EAR insurance policies, for example, cover the
            development of power plants, gas processing facilities, and other
            facilities.
          </span>
        </>,
      ],
    },
    {
      question: "Who can take the EAR Policy?",
      answer: [
        <>
          <span>
            The policy can be purchased jointly by the contractor and the
            employer. All parties involved in any type of construction may be
            covered by insurance:
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Contractors in general</li>
            <li>Subcontractors</li>
            <li>Equipment suppliers and manufacturers</li>
            <li>Purchaser or proprietor</li>
          </ul>
        </>,
      ],
    },
    {
      question: "What is the extended maintenance period in the EAR policy?",
      answer:
        "The extended maintenance period is an additional duration of coverage provided under an EAR policy. It begins immediately after the scheduled completion of the construction and continues for a specified period, typically ranging from several months to a year. This is a period in which the insured contractor complies with its obligations to complete outstanding work and remedy defects as per the provisions of the contract.",
    },
    {
      question: "Is the erection all risk policy compulsory?",
      answer:
        "In India, there is no specific law or regulation that mandates contractors to have an erection all risk policy (EAR insurance) policy. However, taking out an EAR policy is a good idea if you are involved in any construction or erection project. This is because there are many risks involved in these types of projects, and an EAR policy can help to protect you financially in the event of a loss. It is a small investment that can provide you with peace of mind, along with financial protection in the event of a loss.",
    },
    {
      question:
        "Is there any specific time limit set for submitting claims under the erection all policy?",
      answer:
        "Yes, each insurer has set up a deadline for submitting claim documentation. So, it is usually advisable to submit the documents as soon as they become available. The sooner you submit all the necessary paperwork, the sooner you will receive your claim.",
    },
    {
      question:
        "What are the documents required for filing a claim under the erection all risk policy?",
      answer: [
        <>
          <span>
            Here are some common documents that are typically required while
            filing an EAR claim:
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Detailed RFQ (Request for Quotation)</li>
            <li>
              Details related to the principal, contractor, sub-contractor
            </li>
            <li>Estimated cost of the project</li>
            <li>Projects start date and end date, including the bar chart</li>
            <li>Details related to testing for EAR projects</li>
            <li>Equipment details for EAR projects</li>
            <li>Sum Insured breakup towards the different scope of works</li>
            <li>Risk location details</li>
            <li>
              In case of multiple locations- the names and coordinates of all
              locations
            </li>
            <li>Complete/detailed scope of works or contract copy</li>
            <li>Wet work details, if involved</li>
          </ul>
        </>,
      ],
    },
    {
      question: "Who can be insured under the EAR Policy?",
      answer:
        "Both contractors, as well as employers, can be insured in this policy either individually or in joint names. Several parties that can be insured under this policy include general contractors, subcontractors,  equipment suppliers & manufacturers, and also the buyer or the owner.",
    },
    {
      question: "How is the premium computed for the erection all risk policy?",
      answer:
        "An insurance company examines several aspects while calculating risks and quoting the premium for the erection all risk insurance policy. These criteria include the scope, location, cost, and time frame for the construction work",
    },
    {
      question:
        "Can the erection all risks insurance policy cover financial losses caused by delays in the completion of the project?",
      answer:
        "Yes. Most erection all risk policies provide coverage for financial losses during the erection process, including delays in the construction schedule.",
    },
    {
      question: "What do AOG perils mean?",
      answer:
        "In insurance, 'Act of God' (AOG) is a term used to describe perils or events that are beyond human control and are not caused by human action or negligence. These perils are typically covered under insurance policies to provide protection against losses. Acts of God's perils can include a wide range of events, such as earthquakes, hurricanes, floods, lightning strikes, volcanic eruptions, tsunamis, fires caused by natural factors, and other catastrophic events.",
    },
    {
      question: "How is the premium calculated for erection all risk?",
      answer: [
        <>
          <span>Here is how premium is calculated:</span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>
              <span className="font-weight-700">Sum Insured</span> - The higher
              the sum insured, the higher the premium; and vice versa.
            </li>
            <li>
              <span className="font-weight-700">Project Duration</span> - A
              longer installation period will result in a higher premium.
            </li>
            <li>
              <span className="font-weight-700">Type of Project</span> -
              Projects with higher risks, such as large-scale infrastructure
              developments or projects involving environmental and location
              risk, may attract higher premium
            </li>
            <li>
              <span className="font-weight-700">Testing Period</span> - As soon
              as the new machinery is installed, it is tested before being
              handed over to its owners. This period is used to calculate the
              premium.
            </li>
            <li>
              <span className="font-weight-700">
                Insureds seek voluntary access
              </span>{" "}
              - A voluntary excess option, if availed as part of the policy, may
              result in a reduction in premiums.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question: "What is the claim procedure of EAR policy?",
      answer: [
        <>
          <span>The insured shall -</span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>
              Inform the broker, he will handhold and guide you throughout the
              claim settlement process.
            </li>
            <li>
              Notify the police in case of theft or burglary losses or damages
              at the construction site
            </li>
            <li>
              Cooperate with the surveyor of the company to make him inspect the
              affected parts.
            </li>
            <li>
              Provide all information and documentation as requested by the
              company
            </li>
          </ul>
        </>,
      ],
    },
  ],
};
