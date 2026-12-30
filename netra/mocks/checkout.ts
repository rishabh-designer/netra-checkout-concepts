import { SUPPORT_PHONE, SUPPORT_PHONE_DISPLAY, SUPPORT_PHONE_LINK } from "@/constant";
import type { CheckoutContent } from "@netra/types/checkout";
import { TAG_TIPS } from "./tagTips";
import { netraImage, productMarkSrc, LOGOTYPE_SRC, DO_MARK_SRC } from "@netra/lib/images";

export const mockCheckoutContent: CheckoutContent = {
  header: {
    logoSrc: LOGOTYPE_SRC,
    logoAlt: "BimaKavach",
    supportLabel: "Speak to an Expert",
    supportIconSrc: netraImage("media/checkout/headset.svg"),
    cautionIconSrc: netraImage("media/checkout/caution.webp"),
    kolamSrc: netraImage("media/checkout/kozam.svg"),
  },
  title: "Checkout",
  backLabel: "Back to Quotes",
  backToStepLabel: "Back to {step}",
  footer: { totalLabel: "Total Cost:", showSummaryLabel: "Show Purchase Summary", hideSummaryLabel: "Hide Purchase Summary" },
  stepperAriaLabel: "Checkout progress",
  summary: {
    title: "Purchase Summary",
    immediateLabel: "Immediate Purchase",
    productLines: ["Directors & Officers", "Insurance"],
    productIconSrc: DO_MARK_SRC,
    priceTitle: "Price Details",
    detailsShowLabel: "Show purchase details",
    detailsHideLabel: "Hide purchase details",
    premiumLabel: "Premium",
    gstLabel: "GST (18%)",
    stampDutyLabel: "Stamp Duty",
    totalLabel: "Total Cost",
    insurerInfoLabel: "About this insurer",
    tips: { immediate: TAG_TIPS.immediate, insurer: "{insurer} issues this policy and settles its claims" },
  },
  success: {
    headline: "{name}, Your Policy Booking is Confirmed!",
    upNext: {
      lead: "You're covered from today.",
      body: "Your policy will reach your email and {dashboard} by around {issueDate}. Until then, your {riskHeld} is your proof of cover.",
      bodyNoLetter: "Your policy will reach your email and {dashboard} by around {issueDate}.",
      riskHeld: "Risk Held Letter",
      dashboard: "Dashboard",
      // Working days (Mon–Fri) after the payment date.
      issueWorkingDays: 7,
    },
    badgeAlt: "Payment successful",
    stats: {
      startLabel: "Policy Start Date",
      endLabel: "Policy End Date",
      periodLabel: "Coverage Period",
      pendingValue: "To be confirmed",
    },
    // "Due Diligence" shows only while the mandate is still unsigned.
    stepLabels: ["Profiling", "Quotes", "Checkout", "Due Diligence", "Policy Issuance"],
    next: { now: "Next Action", ready: "Ready Now", after: "After {days} Working Days" },
    riskHeldStep: { title: "Download your Risk Held Letter" },
    mandate: {
      title: "Sign your Mandate Letter",
      body: "To issue your new policy, your {mandate}. Don't worry, it's ready, and it's also in your BimaKendra Tasks.",
      link: "Mandate Letter must be signed",
    },
    issuance: { title: "Receive Policy Copy" },
    signLabel: "Sign Mandate Letter",
    riskHeldLabel: "Download Risk Held Letter",
    dashboardLabel: "Visit Dashboard",
    viewPolicyLabel: "View Policy Copy",
    viewPolicyPendingTip: "Ready once the insurer issues your policy",
    riskHeldPendingTip: "Ready once your insurer shares it",
    invoiceLabel: "Download Invoice",
    nextUp: "Next up: sign your mandate, fill in your proposal and get your policy issued!",
    hideNextUp: true,
    mandateToast: {
      title: "Mandate Letter sent",
      description: "We've emailed it to {email}. Sign it there and we'll take it from here.",
    },
    paidLabel: "Paid successfully on {date}",
    coveragesLabel: "{count} Top Coverages",
    personalizedLabel: "{count} Personalised Coverages",
    keyLinesLabel: "{count} Key Features",
    rm: {
      eyebrow: "Meet Your Relationship Manager",
      name: "Shubh Bangar",
      photoSrc: netraImage("media/success/rm-photo.png"),
      phone: SUPPORT_PHONE_DISPLAY,
      phoneHref: SUPPORT_PHONE_LINK,
      phoneIconSrc: netraImage("media/gold-inquiry/call.svg"),
    },
    // Payment pending: nothing to do but wait. The note replaces the Relationship Manager card.
    pending: {
      badgeAlt: "Payment pending",
      headline: "{name}, We're Confirming Your Payment",
      paidLabel: "Payment pending since {date}",
      note: {
        title: "Confirming Your Payment",
        body: "This can take a few minutes. Please don't pay again in the meantime.",
        footer: "We'll email you your payment status shortly.",
      },
    },
    // Payment failed: the one next action is an expert.
    failure: {
      badgeAlt: "Payment failed",
      headline: "{name}, Your Payment Didn't Go Through",
      paidLabel: "Payment failed on {date}",
      expert: {
        title: "Get Help With Your Payment",
        body: "We'll find out what went wrong and help you complete your purchase.",
        label: "Speak to an Expert",
      },
      note: {
        title: "Payment Was Unsuccessful",
        body: "Your payment didn't go through. Our support team is here if you need help.",
        footer: "If any amount was debited, it'll be refunded within 48 hours and reach your account in 5 to 7 working days.",
      },
    },
    suggestions: {
      title: "Your Personalised Suggestions",
      ctaLabel: "Get a Quote",
      immediateLabel: "Immediate Purchase",
      immediateTip: TAG_TIPS.immediate,
      items: [
        { name: "Professional Indemnity Insurance", href: "/professional-indemnity-insurance/", body: "Covers claims that your advice or services caused a client a financial loss.", iconSrc: productMarkSrc("pii"), immediate: true, botReaction: "sighOfRelief" },
        { name: "Cyber Insurance", href: "/cyber-insurance/", body: "Covers the cost of a data breach, ransomware attack or systems going down.", iconSrc: productMarkSrc("cyber"), botReaction: "helloHop" },
        { name: "Commercial General Liability Insurance", href: "/general-liability-insurance/", body: "Covers injury or property damage your business causes to customers and visitors.", iconSrc: productMarkSrc("cgl"), immediate: true, botReaction: "laugh" },
      ],
    },
    loadingLabel: "Confirming your payment",
  },
  preparingLabel: "Preparing Checkout",
  loadingLabel: "Preparing your checkout",
  saveLabel: "Save & Continue",
  ctaBlocked: { fields: "Fill in the required fields first", consent: "Tick the box to confirm first" },
  stepperLabels: { billing: "Billing", verification: "Verification", review: "Review" },
  stepperFinal: {
    label: "Policy Issuance",
    tip: "After payment: a few small tasks, like viewing your Risk Held Letter, before your policy is issued",
  },
  stepperUpcomingTip: "Finish the earlier steps first",
  otherPersonLabel: "Buy in Another Person's Name",
  steps: {
    billing: {
      banner:
        "These details will be shown on your policy & used for communication. You can purchase the policy in another person's name by selecting the option below.",
      sectionTitle: "Primary Policy Details",
    },
    verification: {
      banner: "As per IRDAI guidelines, KYC is mandatory to issue your policy. Upload your GST certificate and we'll fill in your GST and PAN numbers.",
      sectionTitle: "KYC Details",
      companyTitle: "Company Registration Details",
    },
    project: {
      banner: "Please enter the correct details. These details will affect your policy premium.",
      sectionTitle: "Worker Details",
      businessLine: "Type of Business: {business}",
      workersLabel: "Number of Workers",
      workersPlaceholder: "Enter Number of Workers",
      workersRequired: "Please enter the number of workers",
      salaryLabel: "Monthly Salary of Workers",
      salaryPlaceholder: "Amount in Rupees",
      salaryRequired: "Please enter the monthly salary",
      salaryMin: "Average salary per worker can't be less than 5,000",
      workerTypeLabel: "Type of Worker",
      natureOfWorkLabel: "Nature of Work",
      selectPlaceholder: "Select {label}",
      riskTitle: "Risk Location To Be Covered",
      allIndiaLabel: "All India Coverage",
      riskAddressLabel: "Risk Address",
      riskAddressPlaceholder: "Example: 3rd Floor, 1203A, 25th B Main Rd, Sector 2, HSR Layout, Bengaluru, Karnataka 560102",
      riskAddressRequired: "Please enter the risk address",
      riskStateLabel: "Risk State",
      riskCityLabel: "Risk City",
      riskPincodeLabel: "Pincode",
      stateFirst: "Select the state first",
      cityFirst: "Select the city first",
      coversTitle: "Additional Covers",
    },
    review: {
      banner: "Please check your details once more before purchase.",
      sectionTitle: "Details Shown on Policy",
      sectionTitles: { billing: "Billing", verification: "Verification" },
      editLabel: "Edit Details",
      lockedEditTip: "Billing details are locked once saved",
      uploadedLabel: "Uploaded",
      consentText:
        "I confirm all details provided are correct. I understand the broker is not responsible for policy creation errors, as this depends on the insurance company.",
      payLabel: "Pay {price}",
      payNowLabel: "Pay Now",
      requestLabel: "Request Quote",
    },
  },
  upload: {
    hint: "Click to browse, or drag and drop the file here",
    successTitle: "Uploaded successfully",
    successBody: "{file} has been uploaded.",
    failureTitle: "Upload failed",
    tooLarge: "{file} is larger than {size}",
    wrongType: "{file} must be {types}",
    cancelLabel: "Replace File",
    retryLabel: "Try Again",
    disabledTitle: "Unable to upload",
    disabledBody: "Please refresh or try again later.",
    busyTitle: "Uploading…",
    readingLabel: "Reading your document…",
    gstFirst: "Upload the GST certificate first",
  },
  drawer: { saveLabel: "Save Changes", closeLabel: "Close" },
  disclaimer: {
    title: "Disclaimer",
    toggleLabel: "Show or hide the disclaimer",
    // The site's checkout disclaimer (PurchaseFlowDisclaimerFooter), word for word.
    paragraphs: [
      "BimaKavach Insurance Broking Pvt. Ltd. | CIN- BimaKavach Insurance Broking Pvt. Ltd. CIN: U66010MP2022PTC059393 Registered Office: No. 601, Plot No. RCM-09, Scheme No. 140, Sector-E, Shanti Dazzle Building, Indore, Madhya Pradesh – 452016.",
      `Phone No.- ${SUPPORT_PHONE} | Email- namaste@bimakavach.com.`,
      "BimaKavach Insurance Broking Pvt. Ltd. is registered with the Insurance Regulatory and Development Authority of India (IRDAI) as a Direct Insurance Broker (General) bearing Certificate of Registration No. 901 and Registration Code No. IRDAI/DB 985/2022.",
      "The Company holds a Perpetual Certificate of Registration, subject to continued compliance with the Insurance Act, 1938, the applicable IRDAI Regulations, as amended from time to time, and payment of the prescribed annual regulatory fees.",
      "By submitting information through this website, you expressly authorize BimaKavach Insurance Broking Pvt. Ltd. to collect, process, verify and share such information with insurers, service providers and other authorised entities solely for the purpose of providing insurance quotations, policy issuance, policy servicing and claims assistance, in accordance with applicable laws and our Privacy Policy.",
      "The information, quotations, premiums and policy terms displayed on this website are based on information provided by insurers. Final acceptance of risk, premium determination, policy issuance and coverage remain subject to the underwriting guidelines, risk assessment and approval of the respective insurer.",
      "Premiums displayed are indicative unless expressly confirmed by the insurer. Certain proposals may require additional information, medical examination, inspection or underwriting review, which may result in revised terms, conditions or premium.",
    ],
    links: { [SUPPORT_PHONE]: SUPPORT_PHONE_LINK, "namaste@bimakavach.com": "mailto:namaste@bimakavach.com" },
  },
};

/** The standard checkout's words (products without D&O's layout): Primary in place of Billing, no Risk Held Letter. */
export function standardCheckout(content: CheckoutContent): CheckoutContent {
  const review = content.steps.review;
  return {
    ...content,
    stepperLabels: { ...content.stepperLabels, billing: "Primary" },
    stepperFinal: { ...content.stepperFinal, tip: "After payment: a few small tasks before your policy is issued" },
    steps: {
      ...content.steps,
      review: {
        ...review,
        sectionTitles: { ...review.sectionTitles, billing: "Primary Details" },
        lockedEditTip: "Primary details are locked once saved",
      },
    },
  };
}
