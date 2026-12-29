import type { CheckoutContent, CheckoutField } from "@/types/checkout";
import { TAG_TIPS } from "./tagTips";

/* Place of Incorporation choices (city, state). */
const PLACES = [
  "Bengaluru, Karnataka",
  "Chennai, Tamil Nadu",
  "Gurugram, Haryana",
  "Hyderabad, Telangana",
  "Indore, Madhya Pradesh",
  "Jaipur, Rajasthan",
  "Kolkata, West Bengal",
  "Mumbai, Maharashtra",
  "New Delhi, Delhi",
  "Noida, Uttar Pradesh",
  "Pune, Maharashtra",
];

/* Company step fields (Figma 638:20126 exact / 638:18865 fuzzy): Pincode +
   Place side by side, then Address full width under them (typing it offers
   "Kolkata, 700029" from the two). The address can carry its own state: a
   web guess (B) is fuzzy while the pincode and place are confirmed. */
function companyFields(
  status: CheckoutField["status"],
  pincode: string,
  place: string,
  address: string,
  addressStatus: CheckoutField["status"] = status,
  // `readOnly`: nothing on file, so all three are locked and filled only by
  // reading the uploaded GST certificate or PAN card (no typing).
  readOnly = false,
): CheckoutField[] {
  const locked = readOnly || undefined;
  const pin: CheckoutField = { key: "pincode", label: "Pincode", mandatory: true, control: "text", value: pincode, status, placeholder: "Enter Pincode", inputMode: "numeric", maxLength: 6, validate: "pincode", locked };
  const plc: CheckoutField = { key: "place", label: "Place of Incorporation", mandatory: true, control: "select", value: place, status, placeholder: "Select Place of Incorporation", options: PLACES, locked };
  const addr: CheckoutField = { key: "address", label: "Address", mandatory: true, control: "textarea", value: address, status: addressStatus, placeholder: "Enter your company's registered address", locked };
  return [pin, plc, addr];
}

/* KYC number fields (Figma 484:26922), index-aligned with the uploads above
   them: GST under the GST certificate, PAN under the PAN card. */
// `readOnly`: both numbers are locked and filled only by reading an uploaded
// document (no typing).
function kycFields(
  gst: { value: string; status: CheckoutField["status"] },
  pan: { value?: string; seedFrom?: string; status: CheckoutField["status"] },
  readOnly = false,
): CheckoutField[] {
  return [
    { key: "gstin", label: "Company GST Number", mandatory: true, control: "text", value: gst.value, status: gst.status, placeholder: "Enter GST Number", maxLength: 15, validate: "gstin", upper: true, locked: readOnly || undefined },
    { key: "pan", label: "Company PAN", reviewLabel: "Company PAN", mandatory: true, control: "text", value: pan.value, seedFrom: pan.seedFrom, status: pan.status, placeholder: "Enter PAN Number", maxLength: 10, validate: "pan", upper: true, locked: readOnly || undefined },
  ];
}

/* Place of Incorporation from the first three digits of a pincode (demo
   table: one prefix per entry in PLACES). */
const PINCODE_PLACES: [string, string][] = [
  ["560", "Bengaluru, Karnataka"],
  ["600", "Chennai, Tamil Nadu"],
  ["122", "Gurugram, Haryana"],
  ["500", "Hyderabad, Telangana"],
  ["452", "Indore, Madhya Pradesh"],
  ["302", "Jaipur, Rajasthan"],
  ["700", "Kolkata, West Bengal"],
  ["400", "Mumbai, Maharashtra"],
  ["110", "New Delhi, Delhi"],
  ["201", "Noida, Uttar Pradesh"],
  ["411", "Pune, Maharashtra"],
];

/** Fixture for the checkout journey (Figma 484:25856 Billing / 484:26420
 *  Company / 484:26922 KYC / 484:27578 Review). */
export const mockCheckoutContent: CheckoutContent = {
  header: {
    logoSrc: "/figma/logotype.svg",
    logoAlt: "BimaKavach",
    supportLabel: "Speak to an Expert",
    supportIconSrc: "/media/checkout/headset.svg",
    cautionIconSrc: "/media/checkout/caution.webp",
    kolamSrc: "/media/checkout/kozam.svg",
  },
  title: "Checkout",
  backLabel: "Back to Quotes",
  backToStepLabel: "Back to {step}",
  preparingLabel: "Preparing Checkout",
  loadingLabel: "Preparing your checkout",
  footer: { totalLabel: "Total Cost:", showSummaryLabel: "Show Purchase Summary", hideSummaryLabel: "Hide Purchase Summary" },
  saveLabel: "Save & Continue",
  ctaBlocked: { fields: "Fill in the required fields first", consent: "Tick the box to confirm first" },
  stepperLabels: { billing: "Billing", verification: "Verification", review: "Review" },
  stepperFinal: {
    label: "Policy Issuance",
    tip: "After payment: a few small tasks, like viewing your Risk Held Letter, before your policy is issued",
  },
  stepperUpcomingTip: "Finish the earlier steps first",
  stepperAriaLabel: "Checkout progress",
  otherPersonLabel: "Buy in Another Person's Name",
  steps: {
    billing: {
      title: "Billing",
      banner:
        "These details will be shown on your policy & used for communication. You can purchase the policy in another person's name by selecting the option below.",
      sectionTitle: "Primary Policy Details",
      otherPerson: "live",
      // Figma 638:16876: the company (locked, it's what's being insured), then
      // the buyer's name, phone and email, labelled, 2 × 2.
      fields: [
        { key: "companyName", label: "Company Name", reviewLabel: "Company Name", control: "text", seedFrom: "companyName", status: "verified", placeholder: "Company Name", keepForOtherPerson: true, locked: true },
        { key: "fullName", label: "Your Full Name", mandatory: true, control: "text", seedFrom: "fullName", status: "verified", placeholder: "Enter Full Name" },
        { key: "phone", label: "Your Phone Number", mandatory: true, control: "text", seedFrom: "phone", status: "verified", prefix: "+91", placeholder: "0000 000 000", inputMode: "tel", validate: "phone" },
        { key: "email", label: "Your Email Address", mandatory: true, control: "text", seedFrom: "email", status: "verified", placeholder: "Enter Email Address", inputMode: "email", validate: "email" },
      ],
    },
    // KYC Details, then Company Registration Details, on one step. Uploading
    // either document reads it and fills in the rest.
    verification: {
      title: "Verification",
      banner: "As per IRDAI guidelines, KYC is mandatory to issue your policy. Upload your GST certificate or PAN card and BimaNetra will fill in your details.",
      sectionTitle: "KYC Details",
      otherPerson: "hidden",
      // The broker mandate, a tick that gates Save & Continue (in the cases
      // listed). Given here, there's no Mandate Letter to sign after paying.
      mandate: {
        cases: ["A", "B", "C", "D"],
        consentText:
          "I hereby authorise BimaKavach to be my Insurance Broker for this Policy, giving them exclusive access to procure quotes, issue policies, raise endorsements, file claims and renew policies on my behalf.",
        viewLabel: "View Mandate Letter",
        // A plain preview of the letter the tick agrees to.
        letter: {
          title: "Mandate Letter",
          closeLabel: "Close",
          dateLabel: "Date: {date}",
          to: ["To,", "BimaKavach Insurance Broking Pvt. Ltd.", "506, Om Gurudev Plaza, Vijay Nagar, Indore, Madhya Pradesh 452010"],
          subject: "Subject: Appointment of BimaKavach as our Insurance Broker",
          paragraphs: [
            "We, {company}, appoint BimaKavach Insurance Broking Pvt. Ltd. (IRDAI Registration No. 901) as our insurance broker for our Directors & Officers Insurance Policy.",
            "This gives BimaKavach exclusive authority to procure quotes from insurers, issue policies, raise endorsements, file claims and renew policies on our behalf.",
            "This mandate stays in force for the policy period and its renewals, until we withdraw it in writing.",
          ],
          signOff: "For {company}",
          signatory: "Authorised Signatory",
        },
      },
    },
    company: {
      title: "Company",
      banner: "These company details will be shown on your policy & used for policy communication.",
      sectionTitle: "Company Registration Details",
      otherPerson: "hidden",
      cases: {
        // A: registry match, filled and verified (purple, Figma 638:20126).
        A: companyFields("verified", "560095", "Bengaluru, Karnataka", "2nd Floor, Pepe Jeans House, 18 Hosur Road, Koramangala, Bengaluru, Karnataka 560095"),
        // B: pincode and place verified; the address is a web guess (fuzzy)
        // for the customer to check.
        B: companyFields("verified", "700029", "Kolkata, West Bengal", "1st Floor, 4B Panditia Road, Ballygunge, Kolkata, West Bengal 700029", "fuzzy"),
        // C: nothing on file. Locked and empty until a GST certificate or PAN
        // card is uploaded: reading it fills all three.
        C: companyFields("empty", "", "", "", "empty", true),
        // D: an existing customer's (CS Enterprise), on file and verified.
        D: companyFields("verified", "452001", "Indore, Madhya Pradesh", "2nd Floor, 14 Ratlam Kothi, Indore, Madhya Pradesh 452001"),
      },
    },
    kyc: {
      title: "KYC",
      banner: "As per IRDAI guidelines, completing KYC is mandatory to issue your policy.",
      sectionTitle: "KYC Details",
      otherPerson: "hidden",
      uploads: [
        { key: "gstinFile", label: "Upload a PDF or an Image of Your Company GST Certificate", reviewLabel: "GSTIN Upload", title: "Upload Company GST" },
        { key: "panFile", label: "Upload a PDF or an Image of Your Company PAN Card", reviewLabel: "Company PAN Card Upload", title: "Upload Company PAN Card" },
      ],
      cases: {
        A: kycFields({ value: "29AAJCP5565B1Z5", status: "verified" }, { value: "AAJCP5565B", status: "verified" }),
        // B: the PAN was MCA-confirmed in Business; the GSTIN is prefilled and,
        // like everything after the quotes page, reads confirmed (not fuzzy).
        B: kycFields({ value: "19AATFS4271L1ZQ", status: "verified" }, { value: "AATFS4271L", status: "success" }),
        // C: nothing on file. Both numbers are locked and empty until a GST
        // certificate or PAN card is uploaded and read.
        C: kycFields({ value: "", status: "empty" }, { value: "", status: "empty" }, true),
        // D: on file from their earlier policy.
        D: kycFields({ value: "23AAKFC6214M1ZK", status: "verified" }, { value: "AAKFC6214M", status: "verified" }),
      },
      // A: both documents came back from the MCA with the registry match.
      fetched: {
        A: { gstinFile: "PepeJeans-GST-Certificate.pdf", panFile: "PepeJeans-PAN-Card.pdf" },
        // D: already on file with BimaKavach.
        D: { gstinFile: "CSEnterprise-GST-Certificate.pdf", panFile: "CSEnterprise-PAN-Card.pdf" },
      },
      // What reading either document returns, per case.
      ocr: {
        A: {
          gstin: "29AAJCP5565B1Z5",
          pan: "AAJCP5565B",
          pincode: "560095",
          place: "Bengaluru, Karnataka",
          address: "2nd Floor, Pepe Jeans House, 18 Hosur Road, Koramangala, Bengaluru, Karnataka 560095",
        },
        B: {
          gstin: "19AATFS4271L1ZQ",
          pan: "AATFS4271L",
          pincode: "700029",
          place: "Kolkata, West Bengal",
          address: "1st Floor, 4B Panditia Road, Ballygunge, Kolkata, West Bengal 700029",
        },
        C: {
          gstin: "27AAABC1234A1Z5",
          pan: "AAABC1234A",
          pincode: "400013",
          place: "Mumbai, Maharashtra",
          address: "Unit 4, Kamala Mills Compound, Lower Parel, Mumbai, Maharashtra 400013",
        },
        D: {
          gstin: "23AAKFC6214M1ZK",
          pan: "AAKFC6214M",
          pincode: "452001",
          place: "Indore, Madhya Pradesh",
          address: "2nd Floor, 14 Ratlam Kothi, Indore, Madhya Pradesh 452001",
        },
      },
      ocrNotes: { gstinFile: "Read from your GST certificate", panFile: "Read from your PAN card" },
      readingLabel: "Reading your document…",
    },
    review: {
      title: "Review",
      banner: "Please check your details once more before purchase.",
      sectionTitle: "Details Shown on Policy",
      otherPerson: "hidden",
      sectionTitles: { billing: "Billing", verification: "Verification" },
      editLabel: "Edit Details",
      lockedEditTip: "Billing details are locked once saved",
      uploadedLabel: "Uploaded",
      consentText:
        "I confirm all details provided are correct. The insurer issues the policy from these details, so please check them carefully.",
      // `{price}` is the chosen quote's total (GST included).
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
    tooLarge: "{file} is larger than 2MB",
    wrongType: "{file} isn't an image or a PDF",
    cancelLabel: "Try Again",
    retryLabel: "Try Again",
    disabledTitle: "Unable to upload",
    disabledBody: "Please refresh or try again later.",
    fetchedTitle: "Fetched successfully",
    fetchedBody: "{file} has been fetched.",
    fetchedAction: "Upload New",
    maxBytes: 2 * 1024 * 1024,
  },
  summary: {
    title: "Purchase Summary",
    immediateLabel: "Immediate Purchase",
    productLines: ["Directors & Officers", "Insurance"],
    productIconSrc: "/media/products/do.png",
    priceTitle: "Price Details",
    detailsShowLabel: "Show purchase details",
    detailsHideLabel: "Hide purchase details",
    premiumLabel: "Premium",
    gstLabel: "GST (18%)",
    totalLabel: "Total Cost",
    gstRate: 0.18,
    insurerInfoLabel: "About this insurer",
    tips: { immediate: TAG_TIPS.immediate, insurer: "{insurer} issues this policy and settles its claims" },
  },
  success: {
    headline: "{name}, Your Policy is Confirmed!",
    upNext: {
      lead: "You're covered from today.",
      body: "Your policy will reach your email and {dashboard} by around {issueDate}. Until then, your {riskHeld} is your proof of cover.",
      riskHeld: "Risk Held Letter",
      dashboard: "Dashboard",
      // Working days (Mon to Fri) from the payment date, which is day 0.
      issueWorkingDays: 7,
    },
    badgeAlt: "Payment successful",
    stats: {
      startLabel: "Policy Start Date",
      endLabel: "Policy End Date",
      periodLabel: "Coverage Period",
      periodValue: "12 Months",
    },
    // The journey's pills over the greeting card: Due Diligence shows only
    // while the mandate is still to sign.
    stepLabels: ["Profiling", "Quotes", "Checkout", "Due Diligence", "Policy Issuance"],
    // Under the greeting card: what comes next, now and once issued.
    next: { now: "Next Action", after: "After {days} Working Days" },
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
      photoSrc: "/media/success/rm-photo.png",
      phone: "+91-90365-54785",
      phoneHref: "tel:+919036554785",
      phoneIconSrc: "/media/gold-inquiry/call.svg",
    },
    statusToggleLabel: "Show the next payment status",
    // Payment pending: nothing to do but wait; Retry Payment opens once the
    // countdown ends. The note replaces the Relationship Manager card.
    pending: {
      badgeAlt: "Payment pending",
      headline: "{name}, We're Confirming Your Payment",
      paidLabel: "Payment pending since {date}",
      retryLabel: "Retry Payment",
      retryInLabel: "Retry Payment in {time}",
      retrySeconds: 120,
      note: {
        title: "Confirming Your Payment",
        body: "This can take a few minutes. If it hasn't gone through when the timer ends, you can retry your payment.",
        footer: "We'll email you your payment status shortly.",
      },
    },
    // Payment failed: no retry; the one next action is an expert.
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
        { name: "Professional Indemnity Insurance", body: "Covers claims that your advice or services caused a client a financial loss.", iconSrc: "/media/products/pii.png", immediate: true, botReaction: "sighOfRelief" },
        { name: "Cyber Insurance", body: "Covers the cost of a data breach, ransomware attack or systems going down.", iconSrc: "/media/products/cyber.png", botReaction: "helloHop" },
        { name: "Commercial General Liability Insurance", body: "Covers injury or property damage your business causes to customers and visitors.", iconSrc: "/media/products/cgl.png", immediate: true, botReaction: "laugh" },
      ],
    },
    loadingLabel: "Confirming your payment",
    riskHeld: {
      title: "Your Risk Held Letter",
      lead: "You're covered from today.",
      body: "Your insurer is issuing your policy. Until it arrives, this letter is your proof of cover. Share it with anyone who asks, such as your board, a lender or an investor.",
      closeLabel: "Close",
      preview: {
        title: "Risk Held Letter",
        forLabel: "Directors & Officers Insurance Policy for {company}",
        backEyebrow: "Directors & Officers Insurance",
        backTitle: "Customised Risk Report",
      },
      imageAlt: "A preview of your Risk Held Letter",
      downloadLabel: "View",
      whatsappLabel: "Send to WhatsApp",
      downloadToast: { title: "Opening your Document Vault", description: "We'll take you to BimaKendra's Document Vault, where your Risk Held Letter is kept safe." },
      whatsappToast: { title: "Sent to WhatsApp", description: "Your Risk Held Letter is on its way to +91 {phone}." },
      delayMs: 4000,
    },
  },
  disclaimer: {
    title: "Disclaimer",
    toggleLabel: "Show or hide the disclaimer",
    // The first line depends on where it's read; the legal lines never change.
    contextual: {
      checkout: "*The price shown is final for the details you've entered. If any of them turn out to be wrong, the insurer may revise it.",
      success: "*Your cover is held from the date of payment. The insurer issues the final policy after its checks, based on the details you've provided.",
    },
    paragraphs: [
      "BimaKavach Insurance Broking Pvt. Ltd. | CIN- U66010MP2022PTC059393 | Registered Office - 506, 5th floor, Om Gurudev Plaza, Savitri Empire Scheme No 54, Vijay Nagar, Bhamori, Indore, Madhya Pradesh - 452010 Phone No.- 9036554785 | Email- support@bimakavach.com",
      "BimaKavach is registered as a Direct Broker | Registration No. 901, Registration Code No. IRDAI / DB 985/ 2022, Valid till 25/06/2027, Licence category - Direct Broker (General)",
      "The broker is not responsible for policy creation errors, as these depend on the insurance company.",
      "Visitors are being informed that BimaKavach Insurance Broking Pvt. Ltd. holds the right to share the information submitted by you on the website with Insurers. Product information is genuine and exclusively based on information obtained from insurers.",
    ],
  },
  pincodePlaces: PINCODE_PLACES,
  drawer: { saveLabel: "Save Changes", closeLabel: "Close" },
  companyEmailMessage: "Use a company email ending in @{domain}",
  validationMessages: {
    phone: "Enter your 10-digit phone number",
    email: "Enter a valid email address",
    pincode: "Pincodes have 6 digits",
    gstin: "GST numbers look like 29ABCDE1234F1Z5",
    pan: "PAN numbers look like ABCDE1234F",
    // WC's dates (D&O asks none).
    date: "Enter a date as DD/MM/YYYY",
    percent: "Enter a number from 0 to 100",
  },
  // Studio Two Rupees (Case C) demo entries, used when checkout opens without a flow.
  fallbackValues: { fullName: "Ashlen Singh", phone: "9830315312", email: "cdo@studio2rs.in", cin: "AAABC1234A", coverage: "₹5 Cr" },
  fallbackCompanyName: "Studio Two Rupees LLP",
};
