import { useRouter } from "next/navigation";
import { NEXT_IMAGE_BASE_URL } from "@/utils";

import { Row, Col } from "react-bootstrap";

import ClaimProcessCard from "@/component/v3/ClaimProcessCard";
import ClaimProcessInfoCard from "@/component/v3/ClaimProcessInfoCard";

import NotifyIcon from "@/component/v3/Icons/NotifyIcon";
import ArrowRight from "@/component/v3/Icons/ArrowRight";

export const NotificationOfLoss = ({ id }) => {
  const router = useRouter();
  return (
    <ClaimProcessCard
      id={id}
      title="Notification of Loss"
      time="0-2 Days"
      description="The policyholder must notify the insurer within 1-2 days of the loss, detailing the type, location, extent of damage, and any other relevant information. This notification should be sent via email as follows:"
      mailTo={true}
      listItems={[
        {
          title: "Date of Loss"
        },
        {
          title: "Cause of Claim"
        },
        {
          title: "Photos of Damage"
        },
        {
          title: "Transit Route"
        },
        {
          title: "Lorry Copy (LR Copy)"
        },
        {
          title: "Invoice Copy"
        },
        {
          title: "Estimated Loss Amount"
        },
        {
          title: "Location Details (Damage/Loss)"
        },
        {
          title: "Contact Person Name & Mobile (present at damage/loss site)"
        },
        {
          title: "Monetary Claim Letter to the Transporter/Carrier/Logistics Along With Registered Post With Acknowledgement Due"
        },
      ]}
      buttonTitle="Notify"
      buttonIcon={<NotifyIcon />}
      onClick={() => router.push('/claims/filling')}
      note="Once you click “Notify”, an mail popup with the designated individuals will appear in CC with a pre-filled message in the mail body. Please ensure all your details are filled prior to sending the mail."
    />
  );
};

export const ClaimSurvey = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Claim Survey"
    time="1-2 Days"
    description="Once the claim is reported, a surveyor will promptly visit the site to investigate the cause and verify the claim's validity. They will assess the damage and determine the compensation based on the policy’s terms and conditions."
    alert="(Do not move the damaged goods before the surveyor has visited)"
  />
);

export const DocumentationSubmission = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Documentation Submission"
    time="15-30 Working Days"
    description="The surveyor may request relevant documents to support the claim, either before or after their appointment."
    listTitle="Indicative Document List"
    listItems={[
      {
        title: "Claim Form/Bill",
        subItems: [
          "Incident note from the driver (Surveyor may extract at the time of survey)",
          "Invoice copy/Delivery Challan (if any)"
        ]
      },
      {
        title: "E-Way Bill"
      },
      {
        title: "Lorry Copy (LR Copy)/Mate Receipt (for marine  transit by the vessels captain"
      },
      {
        title: "Monetary Letter to the Carrier/Logistics (mandatory within 3 days)"
      },
      {
        title: "Damage Certificate From the Logistics Partner"
      },
      {
        title: "Declaration Copies and Indicating Loss Item Declaration in the Same"
      },
      {
        title: "Vehicle Documents (RC copy, Vehicle permit, Insurance, Driver license)"
      },
      {
        title: "If Any Salvage/Repair Amount Needs to Be Declared, Then the Salvage Quotation (In Case of Food & Pharmaceutical Items, the Destruction Photos Are to Be Provided) Requested as per Discretion of the Surveyor"
      },
      {
        title: "Subrogation Letter (Post claim assessment)"
      },
      {
        title: "Vehicle Documents (post-claim assessment) (RC copy, vehicle permit, insurance, driver license)"
      }
    ]}
    alert="Depending on the marine policy type i.e. Single Transit/Open/STOP, the surveyor may ask for any other documents"
  />
);

export const ClaimAssessment = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Claim Assessment"
    time="7-10 Working Days"
    description="Once all documents are submitted, the surveyor shares the claim assessment and settlement amount based on policy terms and investigation. The insured then needs to give consent."
  />
);

export const FSRSubmission = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="FSR Submission"
    time="7 Working Days"
    description="After the insured gives consent, the surveyor submits the Final Survey Report (FSR) to the insurer, and the final settlement is decided by the insurer."
  />
);

export const FinalApproval = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Final Approval"
    time="No Standard Time Period"
    timeVariant="grey"
    description="Once the insurer receives the FSR, they may ask for more details or proceed with the final settlement, requesting a discharge voucher with the agreed amount. They may also obtain subrogation rights from the insured on stamp paper, if needed."
  />
);

export const PaymentProcessing = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Payment Processing"
    time="3-7 Working Days"
    description="Upon approval of the claim, the insurance company will process the payment to the policyholder or the designated beneficiary."
  />
);

export const ClaimClosure = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Claim Closure"
    description="After the payment is made, the claim is closed. If damages continue or more expenses arise, the claim stays open until everything is resolved."
  />
);

export const EvaluationParametersForClaimSettlement = ({ id }) => {
  const router = useRouter();
  return (
    <ClaimProcessCard
      id={id}
      title="Evaluation Parameters for Claim Settlement:"
      description="After the payment is made, the claim is closed. If damages continue or more expenses arise, the claim stays open until everything is resolved."
      listItems={[
        {
          title: "Deductibles/Excess as per policy"
        },
        {
          title: "Depreciation Value: The decrease in the insured property's value over time due to age, wear and tear, or obsolescence, especially for used or second-hand items"
        },
        {
          title: "Policy Validity: The policy ends when the sum insured is used up or the expiry date arrives, whichever comes first. If the policy covers only sales, returned goods won’t be covered"
        },
        {
          title: "Declarations as per Incoterms as Agreed in Policy, Such as Invoice Value/Invoice Value + 10% for Consignments"
        },
        {
          title: "Salvage/Repair Amount"
        },
        {
          title: "Mandatory Declarations",
          subItems: [
            "A. Open Policies: Submission of monthly declarations",
            "B. Sales Turnover Policies: Quarterly turnover to be declared"
          ]
        },
      ]}
      buttonTitle="File a Claim Now"
      buttonIcon={<ArrowRight />}
      onClick={() => router.push('/claims/filling')}
    />
  );
};

export const SLAForClaimsRelatedMatters = ({ id }) => (
  <ClaimProcessCard
    id={id}
    title="Your Claims Assistance Partners"
  >
    <Row className="g-4 g-xl-5">
      <Col md={6}>
        <ClaimProcessInfoCard
          imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/Claims/shrutiVishnoi_Img.webp`}
          level="1"
          name="Shruti Vishnoi"
          designation="VP Customer Success"
          phone="+91-90365-54783"
          email="shruti.vishnoi@bimakavach.com"
        />
      </Col>
      <Col md={6}>
        <ClaimProcessInfoCard
          imgSrc={`https://${NEXT_IMAGE_BASE_URL}/v3/Claims/rkJain_Img.webp`}
          level="2"
          name="RK Jain"
          designation="COO"
          phone="+91-83193-71283"
          email="rkj@bimakavach.com"
        />
      </Col>
    </Row>
  </ClaimProcessCard>
);