import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { Tilt_Neon } from "next/font/google";
import productStyle from "@/assets/css/product.module.css";

export const featureListContratorAndMachinery = [
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/coveringLossIcon.svg`,
    subTitle: `It is designed for covering loss or damage to various plants and machinery used on construction sites`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/policiesMachineryIcon.svg`,
    subTitle: `Most of the policies have the option to cover only selected machinery under the policy`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/insurancePremiumIcon.svg`,
    subTitle: `The insurance premium depends on the type of equipment, use of equipment, location, and risk you are entailing`,
  },
];

export const tabsContratorPlantAndMachinery = ["Coverages", "Exclusions"];
export const tabListContratorPlantAndMachinery = [
  {
    description: ` Contractor’s plant and machinery (CPM) insurance
        provides coverage for the risks associated with
        machinery and equipment used by contractors in
        construction projects. Here are some common
        coverages typically included in this insurance
        policy:`,
    items: [
      {
        itemsTitle: "Clearance and Removal of Debris",
        itemDescription: `In the event of a covered loss, this add-on
                coverage provides reimbursement for the costs
                incurred in removing debris resulting from the
                damage to insured machinery and equipment.`,
      },
      {
        itemsTitle: "Transit Coverage",
        itemDescription: `This coverage extends protection to the insured
                machinery and equipment during transit, including
                loading and unloading, between different project
                sites or locations.`,
      },
      {
        itemsTitle: "Plant and Machinery Cover for Physical Damage",
        itemDescription: `This coverage protects the insured contractor
                against accidental physical loss or damage to the
                insured machinery and equipment. It includes
                coverage for covered perils such as fire, theft,
                flood, vandalism, accidental damage, and more.
                This coverage applies to items in use or at rest,
                or when they are being dismantled or cleaned, or
                when they are subsequently erected.`,
      },
    ],
  },
  {
    description: `Some common exclusions typically found in
        contractor’s plant and machinery (CPM) insurance
        policies in India:`,
    orderList: [
      `Mechanical or electrical failure or breakdown.`,
      `Pre-existing flaws and damages.`,
      `Losses resulting from the explosion of a pressure container or boiler.`,
      `Vehicles developed and licensed for regular on-road use.`,
      `When the factories or machinery are located on public highways.`,
      `Deterioration of machinery owing to inactivity.`,
      `Replaceable accessories and parts, such as knives,
        bits, drills, saws, cutting edge parts, molds, and
        so on, which have a greater rate of depreciation
        or wear by default.`,
      `Crafts or vessels used on the water.`,
      `Damage or loss caused by partial or total
        immersion in tidal surges. `,
      `Nuclear threats, war, or war-like activity.`,
      `When the machine is being tested.`,
      `Underground machinery other than tunnel boring equipment.`,
      `Any type of indirect loss.`,
      `Damage caused by terrorism.`,
      `Negligence or deliberate behavior by the insured or his representatives `,
      `Any damage for which the supplier or manufacturer
       is accountable.`,
    ],

    addOnCoverage: {
      title: "Add-on Coverage",
      itemCard: [
        {
          itemTitle: "Third-party Liability",
          itemDescription: `This add-on coverage protects the insured
              contractor against legal liabilities arising from
              bodily injury or property damage caused to third
              parties due to the insured machinery and
              equipment's operations. It includes coverage for
              legal defense costs and settlement amounts.`,
        },
        {
          itemTitle: `Express Freight Cover`,
          itemDescription: `This add-on coverage compensates for the
              additional cost of express freight charges
              incurred to replace or repair insured machinery
              and equipment in the event of a covered loss. By
              providing this coverage, the policy ensures that
              the contractor can quickly obtain the necessary
              machinery or equipment to resume work and minimize
              project disruptions.`,
        },
        {
          itemTitle: "Escalation of Cost",
          itemDescription: `This add-on cover ensures that in the event of a
              covered loss, the insured contractor is reimbursed
              for the increased expenses of repairing or
              replacing damaged machinery or equipment. As a
              result of inflation or price changes on the
              market, project costs may escalate.`,
        },
        {
          itemTitle: "Air Freight",
          itemDescription: `This add-on coverage compensates the cost of
              transporting insured machinery and equipment by
              air in the event of a covered loss. A good example
              of this coverage is when time is of utmost
              importance and the quickest way to minimize delays
              is to transport the machinery or equipment by air.`,
        },
      ],
    },
  },
];

export const FAQContratorPlantAndMachinery = {
  title: " About Contractor’s Plant and Machinery Insurance",
  faqList: [
    {
      question: "What is the full form of CPM insurance?",
      answer:
        "The full form of CPM insurance is Contractor's Plant & Machinery Insurance. It is also known as Construction Plant and Machinery Insurance.",
    },
    {
      question: "What is floater cover in CPM policy?",
      answer:
        "The 'floater cover' typically refers to a type of coverage that provides protection for a contractor's movable machinery and equipment. This coverage is designed to safeguard the insured items located at different places against various risks and perils they may be exposed to.",
    },
    {
      question: "What is the difference between peril and coverage?",
      answer: [
        <>
          <span>
            A peril refers to a specific event or circumstance that may cause
            damage, loss, or harm to the insured property or individual. Perils
            can include natural disasters like fire, flood, and earthquake, as
            well as human-caused events like theft, vandalism, or accidents.
          </span>
          <span className="mt-3 d-block">
            Coverage, on the other hand, refers to the protection provided by an
            insurance policy against specific perils. It outlines the scope and
            extent of financial reimbursement or assistance that an insurance
            company will offer in the event of a covered loss or damage.
          </span>
        </>,
      ],
    },
    {
      question:
        "What perils are covered under the contractor’s plant and machinery insurance?",
      answer: [
        <>
          <span>
            The typical perils that may be covered under CPM insurance include:
          </span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Accidental damage</li>
            <li>Earthquake</li>
            <li>Fire and lightning</li>
            <li>Theft and burglary</li>
            <li>Flood and inundation</li>
            <li>Storms, cyclones, and tempests</li>
            <li>
              Damage caused by intentional acts of vandalism, sabotage, or
              malicious actions by third parties
            </li>
          </ul>
        </>,
      ],
    },
    {
      question:
        "What is the duration of the contractor's plant and machinery insurance policy?",
      answer:
        "Typically, CPM insurance policies are issued for a specific period known as the policy term. Generally, this depends on how long the project will last, or how long the equipment and machinery will be in use. It can range from short-term policies that cover a specific small project over a specified time frame, to long-term policies that provide coverage for long-term projects/contract periods.",
    },
    {
      question: "Is plant and machinery a liability or asset?",
      answer:
        "In general, plant and machinery are grouped into the category of assets, more precisely, tangible assets. The term tangible asset refers to an asset that has physical substance, including inventory, a building, rolling stock, manufacturing equipment, and office furniture.",
    },
    {
      question:
        "Who can take the contractor's plant and machinery insurance policy?",
      answer:
        "The policy can be taken by the owner, lessor, or hirer (responsible either legally or through a leasing agreement) of the machinery/equipment. Banks and institutions investing on a construction project can also take this policy.",
    },
    {
      question:
        "What are the additional add-ons one should purchase along with this policy?",
      answer: [
        <>
          <ul className={`${productStyle.listData}`}>
            <li>Owners surrounding property</li>
            <li>Third-party liability</li>
            <li>Escalation</li>
            <li>Removal of debris</li>
            <li>
              Inclusion of express freight, overhead charges, air freight
              charges, and overtime wages
            </li>
            <li>Additional customs duty</li>
          </ul>
        </>,
      ],
    },
    {
      question:
        "Is it necessary to always update my insurance provider when my contact information changes?",
      answer:
        "Yes. It is always important to inform the insurer of any changes in your contact information. This will ensure that you will receive all correspondence promptly.",
    },
    {
      question:
        "How to make an insurance claim for contractor’s plant and machinery?",
      answer: [
        <>
          <span>Please follow the steps mentioned below-</span>
          <ul className={`mt-3 ${productStyle.listData}`}>
            <li>
              Inform your broker instantly. They will handhold and guide you
              through the entire claim settlement process.
            </li>
            <li>Give the surveyor of the insurer your complete cooperation.</li>
            <li>
              Submit a completed claim form along with any necessary documents
              to show the financial loss caused by the accident.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question:
        "Should I inform the company if my old machine/equipment is replaced by a new machine of the same type and model?",
      answer:
        "Yes. When the CPM insurance is issued, the insured needs to provide the serial numbers of the machines at his disposal. If the machines are replaced, the insurer must be informed immediately.",
    },
  ],
};
