import { NEXT_IMAGE_BASE_URL } from "@/utils";

export const whatIsMarinePolicy = [
  `A marine open policy is akin to a specialized insurance plan for businesses that frequently ship goods via the sea. Rather than obtaining insurance for each separate shipment, businesses can acquire coverage for an entire year based on the total value of all their shipments. As cargo is dispatched, the insurance amount gradually diminishes, but the starting coverage amount is typically substantial. Thus, businesses that need to send items consistently over a span of time often opt for a marine open policy as a way to simplify and economize.`,
  `By general convention, the sum insured under a marine open policy should be no less than four times the limit per shipment or the single carrying limit. The premium is customarily paid upfront, reflecting the projected sum insured. Adjustments to the policy's insured sum mean that both the premium and the insured sum shift in line with the submission of each individual voyage declaration. After meticulous examination, modifications are sanctioned in cases of genuine oversights or incorrect declarations. Any premium on the unadjusted insured sum may be returned once the contract comes to an end.`,
  `Much like its counterparts, a marine open policy safeguards against a myriad of risks faced by cargo during its journey. The most common causes for cargo damage or loss during transit include explosions, fires, hijackings, collisions, mishaps, and overturning.`,
];

export const whoNeedMarinePolicy = [
  `A marine open policy is versatile, offering distinct advantages to a broad spectrum of industries. It holds particular significance for businesses that consistently ship cargo throughout the calendar year. The following are illustrations of entities that could greatly benefit from such a policy:`,
];
export const whoNeedListMarinePolicy = [
  `Small and medium-sized enterprises (SMEs)`,
  `Importers and exporters with regular shipment schedules`,
  `Establishments frequently transporting cargo of high intrinsic value`,
  `Freight forwarding entities and logistical organizations`,
  `A gamut of professionals and entities including merchants, contractors, financial institutions, procurement agents, maritime enterprises, and more.`,
];

export const whyGetMarinePolicy = [
  `For businesses that have regular shipping operations, a marine open policy emerges as a prudent choice. Characteristically, this insurance provision is an annual directive, encompassing a singular insured sum. Numerous consignments are included under its umbrella until the entire insured amount is depleted. The essence of an open policy is the luxury it provides to the policyholder by eliminating the need to secure distinct insurance covers for individual consignments or journeys. If your business undertakes a considerable number of analogous transactions within a year, then an open policy would be markedly beneficial.`,
  `Adopting a marine open policy can infuse a sense of tranquillity, knowing that your goods stand shielded against potential transit-related losses or damages. By embracing this protective measure, entities like shipping corporations and courier services can fortify themselves against potential financial setbacks stemming from diverse incidents. These can range from natural calamities, international border disputes, complications linked with waterborne or overland transportation, challenges during aerial conveyance, or even simple mishandling of freight. This policy operates as a reparation agreement, compensating for property damages invoked by certain specified hazards, within the confines of the policy's boundaries. A plethora of commodities and cargo fall under this insurance's purview, allowing you the flexibility to customize the coverage to resonate with your distinct business requisites.`,
];

export const tabsMarinePolicy = ["Coverages", "Exclusions"];

export const tabListMarinePolicy = [
  {
    description: `The coverages offered by a marine open policy can be delineated as follows`,
    items: [
      {
        itemsTitle:`All Risks as per ITC (A) & ICC (A)`,
        itemDescription:`These policies are designed to offer extensive coverage against a myriad of risks, detailed by the Institute Cargo Clauses (A) and the Indian Trade Clauses (A). The "All Risks" provision encompasses protection against physical damage or loss of the insured items, unless there's a specific exclusion mentioned in the policy terms. Thus, the policy accounts for numerous incidents, including but not limited to collisions, transport vehicle overturns, piracy, fire, and mishandling-induced damage. This ensures a thorough safety net, capturing unforeseen and unplanned incidents.`
      },
      {
        itemsTitle:`War and SRCC (Strikes, Riots, and Civil Commotion) Risks in Import and Export`,
        itemDescription:`These policies provide coverage for goods susceptible to damages or losses due to war-related events, such as hostile actions, sabotage acts, and analogous occurrences. Moreover, they cater to disruptions stemming from strikes, riots, civil unrest, and disturbances related to labor that might impede the seamless transit of goods.`
      },
      {
        itemsTitle:`Reconditioning Cost`,
        itemDescription:`Should there be a covered loss or damage, this coverage remunerates the carrier for the expenditures incurred during the reparation or restoration to the original condition. It might comprise machinery repairs, equipment mending, replacement of lost or impaired items, labor charges, material costs for reconditioning, and other related expenses, including shipping and storage.`
      },
      {
        itemsTitle:`Natural Calamities`,
        itemDescription:`This coverage offers protection against losses or damages to cargo due to natural disasters, such as hurricanes, storms, earthquakes, or tsunamis.`
      },
      {
        itemsTitle:`Explosion`,
        itemDescription:`Should there be an explosion or a related incident, this coverage ensures protection for your consignment and any other property or cargo on board. It also covers salvage and recovery expenses stemming from the explosion and liabilities related to damages to other carriers and properties.`
      },
      {
        itemsTitle:`SRCC for Inland Transit`,
        itemDescription:`This policy thoroughly covers the adversities linked to inland transit, incorporating potential interruptions caused by strikes, riots, civil unrest, and similar events. The SRCC coverage guarantees financial safeguarding for businesses against potential damages or losses to their commodities due to such unpredictable incidents, regardless of the mode of inland transit, be it by road, rail, or other methods.`
      },
      {
        itemsTitle:`Theft, Pilferage & Non-Delivery (TNPD) in Basic Cover`,
        itemDescription:`These policies grant primary coverage against specific perils that might arise during the intricate transit of goods from their origin to the final destination. The coverage ensures businesses receive compensation for commodities that are stolen, pilfered, or not delivered to their designated endpoint.`
      },
    ],
  },
  {
    description: `Outlined below are prevalent exclusions usually present in a marine open policy in India`,
    items: [
      {
        itemsTitle: `Normal Wear & Tear, Volume & Weight Loss, Liquid Leakage`,
        itemDescription:`Damages or losses arising from volume reduction, weight decrease, liquid spills, or ordinary wear and tear aren't covered for the insured commodities.`
      },
      {
        itemsTitle: `Intentional or Willful Activities by the Insured`,
        itemDescription:`The policy does not account for damages or losses incurred due to intentional or deliberate actions by the insured or their representatives, like deliberately damaging their own consignment.`
      },
      {
        itemsTitle: `Inadequate Packaging`,
        itemDescription:`The policy doesn't cover losses stemming from the insured's negligence or their failure to take prudent measures while packaging or prepping the insured commodity for dispatch.`
      },
      {
        itemsTitle: `Inherent Nature`,
        itemDescription:`Damages or losses that originate from the inherent attributes or defects of the insured item are not included.`
      },
      {
        itemsTitle: `Default in Financial Commitments`,
        itemDescription:`This coverage exclusion relates to damages or losses resulting from a business's inability to meet its financial obligations, such as loan defaults. This exclusion often comes into play when an entity, like a goods forwarder, cannot fulfill their contractual duties in delivering or transporting commodities due to monetary constraints.`
      },
    ]
  },
];

export const claimSectionMarinePolicy = [
  {
    title: "Claim for Product Damage During Sea Export",
    image: `https://${NEXT_IMAGE_BASE_URL}/incident/mop_incident1.webp`,
    itemsList: [
      {
        title: "Incident",
        description: `Imagine a prominent Indian enterprise, ABC Exports, renowned for exporting electronic products to global destinations. In January, ABC Exports filled a container with electronic items, destined for Europe, aboard a cargo vessel. Tragically, during the sea journey, a fire erupted in the ship's storage area, leading to substantial damage to both the container and the products inside. Fast forward to July, and ABC Exports encountered another fire mishap, but on this occasion, their shipment was en route to Asia.`,
      },
      {
        title: "Resolution",
        description: `Astutely, ABC Exports had earlier procured a marine open insurance policy. Post both fire incidents, they activated the claims procedure with their insurance company, aiming to attain reimbursement for the damages. The insurance entity evaluated the claims and granted a financial compensation to ABC Exports, aligning with the damaged goods' value, restricted to the policy's stated amount.Astutely, ABC Exports had earlier procured a marine open insurance policy. Post both fire incidents, they activated the claims procedure with their insurance company, aiming to attain reimbursement for the damages. The insurance entity evaluated the claims and granted a financial compensation to ABC Exports, aligning with the damaged goods' value, restricted to the policy's stated amount.`,
      },
    ],
  },
];

export const FAQMarineOpenPolicy = {
  title: "About Marine Open Policy ",
  faqList: [
    {
      question: "What distinguishes a marine open policy from a stop policy?",
      answer:"The primary distinction between a marine open policy and a marine sales turnover policy (STOP) lies in their coverage scope. A marine open policy is concerned with the value of the transported items. Conversely, a STOP policy zeroes in on an enterprise's sales revenue."
    },
    {
      question: "What does a marine open cover policy entail?",
      answer:"A marine open cover provides insurance for all commodities and shipments that are dispatched during the policy's active period. It ensures that these shipments are shielded comprehensively. Such a policy could either be a perpetually valid one or subject to periodic renewals."
    },
    {
      question: "Do marine insurance policies come with a surrender value?",
      answer:`Conventionally, marine insurance policies don't offer a surrender value. The term "surrender value" is more prevalent in the realm of life insurance schemes, like whole life or endowment plans. In these, the insured can avail a specified sum if they opt to discontinue or relinquish the policy prior to its culmination. Marine insurance primarily focuses on offering protection to goods or shipments from assorted threats and dangers while in transit.`
    },
    {
      question: `How is the "per sending limit" in marine insurance defined?`,
      answer:`The "per sending limit" signifies the utmost liability the insurance firm agrees to for the insured's possessions dispatched in one consignment. Depending on the policy's specifics, there could be a universal limit for all transport means or individual limits set for each transportation method.`
    },
    {
      question: "Who is eligible to procure marine open inland transit insurance?",
      answer:"Any individual or enterprise involved in shipping commodities and undertaking numerous consignments annually can avail this insurance. It is tailored to shield the transported items from potential damages or losses."
    },
  ]
  }