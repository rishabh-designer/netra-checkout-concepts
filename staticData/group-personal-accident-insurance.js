import { NEXT_IMAGE_BASE_URL } from "@/utils";
import productStyle from "@/assets/css/product.module.css";

import EmployerIcon from '@/component/Icons/Employer'
import EmployeeIcon from '@/component/Icons/Employee'

export const whatIsGroupPersonalAccident = [
  "A Group Personal Accident (GPA) Insurance policy helps protect you and your family financially in case you suffer an accident that results in death or disability. It compensates policyholders in events such as accidental death, loss of limbs or eyes, permanent partial disability, and permanent total disability. Whether your group is large or small, customizable GPA policies can meet the needs of all members. Additionally, discounts are available based on the group's size.",
];

export const GroupPersonalAccidentList = [
  `Small to large organizations can avail themselves of GPA Insurance for their employees and board members.`,
  `Coverage includes medical expenses, hospitalization costs, disability benefits, and death.`,
  `In cases of permanent disability or death, an educational fund may be available for dependent children.`,
  `Policy tenures generally last one year.`,
]

export const whoNeedGroupPersonalAccident = [
  `Registered entities such as companies, associations, educational institutions, and government agencies should have GPA insurance for their employees.`,
  <><span className='font-weight-600'>Early Stage Startups</span> <span className='d-block'></span>Even small startup teams can purchase GPA insurance, an effective tool for attracting and retaining top talent.</>,
  <><span className='font-weight-600'>SMEs</span> <span className='d-none d-lg-block'></span>As your company expands, managing insurance and employee benefits becomes increasingly complex. GPA insurance helps you offer excellent medical coverage to your employees.</>,
  <><span className='font-weight-600'>Large Organizations</span> <span className='d-block'></span>Large organizations commonly provide GPA insurance to their employees. BimaKavach offers various benefits for such organizations, covering all members uniformly, regardless of age, gender, or position.</>
];

export const whyGetGroupPersonalAccident = [
  `Accidents are unfortunate events that can financially strain families, especially if the primary breadwinner is involved. GPA insurance provides financial support in such scenarios. It can deliver a lump-sum payment or income replacement, helping cover medical bills, lost wages, or other expenses resulting from the accident. For employers, offering this insurance underlines your commitment to employee well-being and financial security.`,
];

export const benefitTabListGroupPersonalAccident = [
  {
    items: [
      {
        itemIcon: `https://${NEXT_IMAGE_BASE_URL}/icons/employeeFinancialStabilityIcon.svg`,
        itemTitle: "Employee Financial Stability",
        itemDescription: "Protect your team members from unpredictable life events by offering GPA insurance.",
      },
      {
        itemIcon: `https://${NEXT_IMAGE_BASE_URL}/icons/employeeWellBeingIcon.svg`,
        itemTitle: "Employee Well-being",
        itemDescription: `Providing benefits like GPA insurance fosters a sense of belonging among your team, which in turn increases  productivity and creativity.`,
      },
      {
        itemIcon: `https://${NEXT_IMAGE_BASE_URL}/icons/employeeRetentionIcon.svg`,
        itemTitle: "Employee Retention",
        itemDescription: `In an age where companies are extending myriad  benefits, retaining talent poses a formidable challenge. Group Personal Accident Insurance acts as a strong incentive, enhancing employee loyalty.`,
      },
    ],
  },
];

export const tabsGroupPersonalAccident = ["Coverages", "Exclusions"];

export const tabListGroupPersonalAccident = [
  {
    description: `Here are some incidents covered under the policy`,
    items: [
      {
        itemsTitle: "Accidental Death",
        itemDescription: `If the insured person dies in an accident, the insurer pays the sum insured to the nominee.`,
      },
      {
        itemsTitle: "Permanent Partial Disability",
        itemDescription: `An employee who becomes partially disabled due to an injury will receive a sum assured, usually ranging from 2% to 60%, depending on the policy terms and conditions.`,
      },
      {
        itemsTitle: "Permanent Total Disability",
        itemDescription: `If an employee suffers an accident resulting in permanent disability, or a disability lasting at least a month, the employee is entitled to compensation from the insurer. This compensation can be up to the sum insured.`,
      },
      {
        itemsTitle: "Educational Benefits",
        itemDescription: `Should an employee suffer permanent disability or death, the insurance company will cover the educational expenses for his/her dependent children.`,
      },
      {
        itemsTitle: "Ambulance Charges",
        itemDescription: `These cover the expenses associated with transporting the injured employee from the accident scene to a medical facility.`,
      },
      {
        itemsTitle: "Weekly Benefits",
        itemDescription: `A company pays weekly compensation if an employee is fully disabled due to an accident.`,
      },
      {
        itemsTitle: "Transport of Mortal Remains",
        itemDescription: `The policy reimburses the cost of transporting the deceased from the accident site to a hospital, residence, or crematory.`,
      },
      {
        itemsTitle: "Bone Fractures",
        itemDescription: `A lump sum payment is made for incidents involving bone fractures. The policy clearly states which types of broken bones are covered.`,
      },
    ],
  },
  {
    description: `Generally, GPA insurance does not cover:`,
    orderList: [
      `Natural death`,
      `Injuries caused by alcohol or drugs`,
      `Acts of law violation`,
      `War and nuclear perils`,
      `Pregnancy or childbirth`,
      `Ionizing radiation or radioactivity`,
    ],
  },
];

export const claimSectionGroupPersonalAccident = [
  {
    title: "Medical Expense Claim due to Accident at Workplace",
    image: `https://${NEXT_IMAGE_BASE_URL}/incident/gpa_incident1.webp`,
    itemsList: [
      {
        description: `ABC Manufacturing Pvt. Ltd., a company with a workforce of 200 employees in Bangalore, opted for group personal accident insurance for its staff. Mr. Vasisth, an employee, unfortunately suffered a severe workplace accident resulting in partial disability. Thanks to the company's GPA insurance policy, Mr. Vasisth received a lump-sum payment per the policy terms, aiding in his medical expenses and financial support during his recovery and rehabilitation.`,
      },
    ],
  },
];

export const FAQGroupPersonalAccidentInsurance = {
  title: "About Group Health Insurance Policy",
  faqList: [
    {
    question: "What is the difference between group mediclaim and retail health insurance?",
    answer: "The primary distinction between group health insurance and individual health insurance is that the former provides coverage shared among a group of individuals connected under specific conditions. In contrast, individual health insurance exclusively covers the individual policyholder.",
  },
  {
    question: "Is medical insurance part of employees' expense?",
    answer: "In most scenarios, yes. The medical insurance premium that the company pays on the employee's behalf typically factors into the CTC (cost to company) structure presented to the employees when they join.",
  },
  {
    question: "How does claim admissibility vary by room type?",
    answer: "For group mediclaim policies, claim admissibility might differ based on the room type selected by the insured during hospitalization. Sub-limits (specific percentages of the sum insured amount) often apply to various hospital expenses, like room rent. Therefore, policyholders are advised to adhere to the room rent limit to ensure hassle-free claim admissibility.",
  },
  {
    question: "Is group health insurance for employees mandatory?",
    answer: "On 15 April 2020, the Ministry of Home Affairs issued an order (No. 40-3/2020-DM-I (A)), where point no. 5 in the associated Standard Operating Procedure (SOP) mandates medical insurance for all employees.",
  },
  {
    question: "What determines the premium of group health insurance?",
    answer: [
      <>
        <span>Premiums in group health insurance are derived from several factors assessing the risk of covering a group. These factors typically include:</span>
        <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Number of individuals in the group</li>
            <li>Gender distribution within the group</li>
            <li>Average age of group members</li>
            <li>Family composition of the employees</li>
            <li>The occupation or industry nature of the group members</li>
            <li>Specified coverage limits for the group policy</li>
            <li>Chosen additional benefits</li>
        </ul>
      </>
    ],
  },
  {
    question: "What is group insurance room rent capping?",
    answer: "Group mediclaim policies often establish sub-limits or caps for diverse hospital expenses, including room rent. Claim admissibility might differ based on the room type an insured selects during hospitalization. Policyholders are advised to adhere to the room rent limit to facilitate smooth claim admissibility.",
  },
  {
    question: "How does group health insurance offer maternity benefits?",
    answer: [
      <>
        <span>Group health insurance generally provides maternity benefits as follows:</span>
        <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Pre and post-natal expenses: Coverage often extends to 60 days before and 90 days post-hospitalization.</li>
            <li>In-patient hospitalization: Hospitalization costs, such as doctor consultation fees, surgeries, and room rent, are covered.</li>
            <li>Type of delivery: Both delivery types (natural and C-section) are included.</li>
            <li>Vaccination costs: Expenses for baby vaccinations post-birth, aligned with the WHO schedule, are covered</li>
        </ul>
        <span className='mt-3'>Lawful pregnancy termination: Costs related to legal terminations fall under the maternity coverage. It's crucial to review the insurance policy comprehensively to grasp the exact maternity benefits offered.</span>
      </>
    ],
  },
  {
    question: "Do we require a pre-existing disease waiver?",
    answer: "A pre-existing disease waiver within group health insurance can be invaluable. It ensures coverage for treatments and costs related to pre-existing conditions from the policy's outset, devoid of specific waiting periods or exclusions. Such a waiver guarantees immediate medical treatment and services access for any pre-existing conditions.",
  },
  {
    question: "What distinguishes a cashless claim from a reimbursement claim in Group Health Insurance?",
    answer: "In a cashless claim, policyholders visit a network-affiliated hospital, where the insurer authorizes an initial amount and settles the rest post-treatment. In contrast, a reimbursement claim involves the policyholder paying hospital bills post-treatment and subsequently seeking approval from the insurer by submitting these bills and any related medical documents.",
  },
  {
    question: "How do you file a cashless claim for Group Health Insurance?",
    answer: [
      <>
        <span>To initiate a cashless claim in group health insurance, adhere to the steps below:</span>
        <ul className={`mt-3 ${productStyle.listData}`}>
            <li>Complete a pre-authorization form at the TPA counter during admission and notify your insurance company beforehand for ultimate approval.</li>
            <li>Present necessary documents at the TPA counter, such as the cashless healthcare card from your insurer and KYC document copies for verification.</li>
            <li>The insurance company, upon reviewing these documents, provides cashless approval for your hospitalization and retains all treatment-related documentation.</li>
            <li>It's prudent to procure a personal copy of these documents for your records. Retain all medical reports, test outcomes, discharge summaries, etc., as they are pivotal for seamless claim processing and future referencing.</li>
            <li>Cashless hospitalization enables the insurer to bear your treatment costs, with the policyholder accountable for any charges not covered per insurance guidelines.</li>
        </ul>
      </>,
    ],
  },
  ],
};
