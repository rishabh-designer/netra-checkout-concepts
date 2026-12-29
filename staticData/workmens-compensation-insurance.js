import { NEXT_IMAGE_BASE_URL } from "@/utils";
import productStyle from "@/assets/css/product.module.css";


export const whoNeedsWorkmenCompensation = [
  `Companies with a workforce of more than 20 employees are
  mandated by law to possess this form of assurance. As per
  the Employees' State Insurance Act of 1948, employers are
  obligated to extend insurance benefits to their employees.
  Claims under this assurance can be categorized into four
  types, namely accidental death, permanent total
  disability, permanent partial disability, and temporary
  total disability.`,
  `This policy is primarily designed to offer financial
  security to workers and their families in case of adverse
  workplace incidents.`,
];

export const claimStepsWorkmenCompensation = [
  `Start by notifying the factory inspector promptly if an accident occurs on your premises.`,
  `Follow this up by formally informing the insurance company in writing about the worker's disability or unfortunate demise.`,
  `The insurance company will deploy a professional investigator to confirm the veracity of the claim.`,
  `Ensure that you provide any documents requested by the insurance company for further validation of the claim.`,
  `If you receive a notice from the workmen's compensation commissioner, promptly forward it to your insurance company.`,
  `Meanwhile, submit the claim form along with all necessary documentation to your insurance provider.`,
];

export const whyGetWorkmenCompensation = [
  `Financial coverage for employees who suffer injuries
  while on duty, ensuring their wellbeing and financial
  stability.`,
  ` Most workmen's compensation policies include coverage
    for not only permanent staff but also for temporary and
    contract workers, extending the protective umbrella to
    all your employees.`,
  `Acquiring this insurance helps maintain legal compliance
    within your organization, ensuring you meet all
    regulatory requirements. `,
  ` If an injury leaves a worker incapacitated and unable to
      perform their duties, this policy assures them a
      consistent monthly income, allowing them to focus on
      recovery without financial distress.`,
  `In the unfortunate event of a work-related fatality,
    workmen's compensation insurance steps in to provide
    death benefits, offering essential support to the
    bereaved family.`,
  `Investing in workmen's compensation insurance can shield
your business from hefty fines and penalties, promoting
financial security and reputation preservation.`,
];

export const featureListWorkmenCompensation = [
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/compensationCalculationIcon.svg`,
    title: "Compensation Calculation",
    subTitle: `This policy considers factors like the
        employee's age, role, and average monthly wage
        for compensation calculation.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/fixedRatesIcon.svg`,
    title: "Fixed Rates",
    subTitle: `Fixed minimum and maximum compensation rates
        apply for death and disability cases, subject to
        periodic reviews.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/dependentCompensationIcon.svg`,
    title: "Dependent Compensation",
    subTitle: `In the unfortunate event of an employee's death,
        their dependents become eligible for
        compensation from the employer.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/employeeProtectionIcon.svg`,
    title: " Employee Protection",
    subTitle: `The enforcement of the Employee Protection
        Assurance policy falls under the purview of the
        'Social Security Division' of the Ministry of
        Labour & Employment.`,
  },
  {
    icon: `https://${NEXT_IMAGE_BASE_URL}/icons/implementationAssuranceIcon.svg`,
    title: " Implementation Assurance",
    subTitle: `Each state government appoints Compensation Commissioners dedicated to the effective implementation of this insurance policy.`,
  },
];

export const tabsWorkmenCompensation = [" Coverages", "Exclusions"];
export const tabListWorkmenCompensation = [
  {
    description: `Workmen's Compensation Insurance facilitates
          employers to offset the financial responsibilities
          related to their employees' work-related injuries or
          illnesses. Here's an overview of the principal
          protections provided by a standard workmen's
          compensation insurance policy in India:`,
    items: [
      {
        itemsTitle: "Medical Expenses Coverage:",
        itemDescription: `The policy covers medical costs stemming from
                                work-related injuries or illnesses. This includes
                                charges for hospital stays, doctors'
                                consultations, diagnostic tests, medications,
                                surgeries, and other necessary medical treatments.
                                Immediate medical needs, like ambulance services
                                or emergency care, are typically included. The
                                policy may also extend to rehabilitation costs
                                like physical therapy, vocational training, and
                                necessary aids that assist the employee's recovery
                                and return to work.`,
      },
      {
        itemsTitle: "Physical Injury Coverage:",
        itemDescription: `The policy includes coverage for physical injuries
                                sustained by employees in the course of their
                                employment. This comprises injuries occurring on
                                the employer's premises, during work-related
                                activities, or while traveling for work. The
                                policy also covers associated medical costs,
                                including hospitalization, doctors' fees,
                                diagnostic tests, medications, surgeries, and
                                rehabilitation services.`,
      },
      {
        itemsTitle: "Death or Disability Coverage:",
        itemDescription: `The policy provides benefits for death or
                                disability resulting from work-related accidents
                                or occupational diseases. Compensation is extended
                                to the dependents or nominees of a deceased
                                employee. If an employee suffers from permanent or
                                temporary disability due to a work-related
                                incident, the policy provides compensation aligned
                                with the degree of disability. It may also cover
                                rehabilitation costs for disabled employees,
                                including medical treatments, physical therapy,
                                vocational training, and assistive devices.`,
      },
      {
        itemsTitle: "Occupational Diseases Coverage:",
        itemDescription: `The policy extends coverage for occupational
                                diseases as outlined in the Workmen's Compensation
                                Act, 1923 and its amendments. To claim this
                                coverage, the employee must provide medical
                                evidence verifying that the disease is a direct
                                result of their occupation or workplace
                                environment. Upon confirmation, the policy covers
                                the relevant medical costs, including hospital
                                stays, doctors' fees, diagnostic tests,
                                medications, surgeries, and other necessary
                                treatments.`,
      },
    ],
  },
  {
    description: `Workmen's compensation insurance policies come with
                              certain exclusions, which may vary depending on the
                              insurance provider and the specific policy terms.
                              Some commonly encountered exclusions in these
                              policies in India are:`,
    orderList: [
      `Assumed liabilities of the insured.`,
      `Injuries caused by war, foreign invasion, or
            mutiny.`,
      `Employees not classified as workers according to
            the Workmen's Compensation Act.`,
      `Penalties or interests imposed on an employee due
            to legal complications.`,

      `Accidents or death caused by self-inflicted harm
            or intentional aggravation of an injury.`,
      `Health issues or accidents occurring while the
            employee was under the influence of drugs or
            alcohol.`,
      `Liabilities pertaining to the employees of
            contractors.`,
    ],
  },
];

export const tabTitleWorkmenCompensation = ["Incident 1", "Incident 2"];
export const claimWorkmenCompensation = [
  {
    title: "Claim for dead employee in manufacturing company",
    image: `https://${NEXT_IMAGE_BASE_URL}/incident/workmen_incident1.webp`,
    itemsList: [
      {
        title: "",
        description: `ABC Manufacturing is a large industrial company
        that employs hundreds of workers. To protect their
        employees and comply with legal requirements, they
        have a workers' compensation insurance policy in
        place. Unfortunately, one of their workers died
        because of a mishap in the production unit. As ABC
        company has an WC insurance in place, the insurer
        agrees to indemnify the workers family for the
        accident.`,
      },
    ],
  },
  {
    title: "Claim for injured employee in construction company",
    image: `https://${NEXT_IMAGE_BASE_URL}/incident/workmen_incident2.webp`,
    itemsList: [
      {
        title: "",
        description: `John works as a construction worker for XYZ Construction Company, which is responsible for various building projects. XYZ Construction Company has a workers' compensation insurance policy in place to ensure the well-being of its employees. John got injured at the construction site, and the insurer assessed the claim based on the severity of the injury, applicable laws, and medical evidence. If the claim is approved, the insurance company will cover John's medical expenses, rehabilitation costs, and wage replacement benefits as required.`,
      },
    ],
  },
];

export const FAQWorkmenCompensationInsurance = {
  title: "About Workmen's Compensation Policy",
  faqList: [
    {
      question: "What is the workmen's compensation act in simple words?",
      answer:
        "The Workmen's Compensation Act, 1923 is an Indian law that provides financial protection to workers who suffer injuries or disabilities while performing their job duties. The Act ensures that employees receive compensation for any injury, disability, or death arising out of and during the course of their employment. Under the Act, if a worker sustains an injury or dies due to an accident at the workplace, the employer is liable to pay compensation to the worker or their dependents. The compensation amount is determined based on the nature of the injury, the worker's monthly wages, and other factors. Since 2010, this Act has been known as the Employee's Compensation Act.",
    },
    {
      question:
        "What is the difference between workmen's compensation and employee compensation?",
      answer:
        "There is no significant difference in the legal provisions or the purpose of the Indian law. Both 'Workmen's Compensation' and 'Employees' Compensation' essentially refer to the same concept of providing financial protection and compensation to workers who suffer injuries, disabilities, or death in the course of their employment.",
    },
    {
      question:
        "What are the salient features of the workmen's compensation act?",
      answer: [
        <>
          <span>Here are some of the key features of the Act:</span>
          <ul className={`mt-4 ${productStyle.listData}`}>
            <li>
              The Act covers employees across industries, including factories,
              mines, construction sites and more.
            </li>
            <li>
              The Act imposes a statutory liability on employers to compensate
              workers for injuries, disabilities, or death arising out of and
              during the course of their employment.
            </li>
            <li>
              It establishes a formula for calculating compensation based on the
              nature and extent of the injury or disability.
            </li>
            <li>
              It covers the reimbursement of medical expenses incurred by the
              worker for treatment related to the work-related injury or
              illness.
            </li>
            <li>
              The Act also requires employers to obtain insurance policies to
              cover their liability for compensation.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question: "How is workmen's compensation calculated in India?",
      answer: [
        <>
          <span>
            The calculation of workmen's compensation in India, as per the
            provisions of the Workmen's Compensation Act, involves considering
            several factors. The key elements used in determining the
            compensation amount include:
          </span>
          <ul className={`mt-4 ${productStyle.listData}`}>
            <li>Monthly wages of the injured worker</li>
            <li>
              The extent and nature of the injury or disability suffered by the
              worker
            </li>
            <li>The age of the worker at the time of the injury</li>
            <li>Compensation formula, as provided in the Act</li>
          </ul>
        </>,
      ],
    },
    {
      question: "What are the rules of workmen’s compensation?",
      answer: [
        <>
          <span>
            The rules governing workmen's compensation in India are outlined
            under the Workmen's Compensation Act and its associated regulations.
            While the specific rules may vary between states, here are some
            common aspects and provisions:
          </span>
          <ul className={`mt-4 ${productStyle.listData}`}>
            <li>
              The Act establishes the employer's liability to provide
              compensation for work-related injuries, disabilities, or death.
            </li>
            <li>
              Employers are required to report any work-related accidents
              resulting in death or serious injuries to the appropriate
              authorities within the specified time frame.
            </li>
            <li>
              Employers are mandated to obtain insurance policies to cover their
              liability for compensation.
            </li>
            <li>
              It establishes a formula for calculating compensation based on the
              nature and extent of the injury or disability.
            </li>
            <li>
              It covers the reimbursement of medical expenses incurred by the
              worker for treatment related to the work-related injury or
              illness.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question: "Who is eligible for workmen's compensation?",
      answer: [
        <>
          <span>
            The Workmen's Compensation Act or Employees Compensation Act applies
            to the following entities:
          </span>
          <ul className={`mt-4 ${productStyle.listData}`}>
            <li>
              Employees working in mines, docks factories, plantations,
              oilfields, construction establishments, and other establishments
              listed in Schedule II of the Act.
            </li>
            <li>
              Persons recruited for working abroad and those employed outside
              India, as mentioned in Schedule II of the Act.
            </li>
            <li>
              Person recruited as the helper, mechanic, cleaner, driver or
              others in connection with a motor vehicle and to the members of
              the crew of an aircraft.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question: "Where is workmen’s compensation applicable?",
      answer: [
        <>
          <span>
            The Workmen's Compensation Act is applicable to the following
            entities:
          </span>
          <ul className={`mt-4 ${productStyle.listData}`}>
            <li>
              Employees working in mines, docks factories, plantations,
              oilfields, construction establishments, and other establishments
              listed in Schedule II of the Act.
            </li>
            <li>
              Persons recruited for working abroad and those employed outside
              India, as mentioned in Schedule II of the Act.
            </li>
            <li>
              Person recruited as the helper, mechanic, cleaner, driver, or
              others in connection with a motor vehicle and to the members of
              the crew of an aircraft.
            </li>
            <li>
              Please note that this act does not apply to the members of the
              armed forces & workmen covered under the ESI Act.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question: "What is the process of WC claims?",
      answer: [
        <>
          <span>The following process must be followed:</span>
          <ul className={`mt-4 ${productStyle.listData}`}>
            <li>
              The insured must immediately notify the insurance provider of the
              occurrence of the incident.
            </li>
            <li>
              If the accident occurs at a manufacturing facility, the factory
              inspector must be notified promptly.
            </li>
            <li>
              The claim must subsequently be put forward in writing, together
              with all appropriate documents.
            </li>
            <li>
              A representative from the insurance provider verifies the claim.
            </li>
            <li>
              Depending on the outcome of the verification, the insurer may
              approve or refuse the claim.
            </li>
          </ul>
        </>,
      ],
    },
    {
      question: "What can be the maximum claim in WC policy?",
      answer:
        "The maximum claim amount under a workmen's compensation policy in India can vary depending on the terms and conditions of the insurance policy and the specific provisions of the insurance company. The compensation limit for workmen's compensation in India is determined by the Employees' Compensation Act, which sets the maximum amounts for different types of injuries and disabilities",
    },
    {
      question: "Is workmen's policy compulsory?",
      answer:
        "The Workmen Compensation Act of 1923 mandates employers in India to pay compensation to their employees who work under hazardous situations. Schedule II of this Act makes Workmen's Compensation Insurance mandatory for employers of plantations, mines, factories, mechanically propelled vehicles, construction works, and other unsafe occupations to protect the occupational rights of their workmen. These provisions of the Act are also extended to those who deal with Liquefied Petroleum Gas (LPG) and other such mechanical devices (for example, chefs in restaurants and hotels).",
    },
  ],
};
