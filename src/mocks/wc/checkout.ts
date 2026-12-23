import { deepMerge, replaceExact, type ContentOverlay } from "@/lib/overlay";
import { WC_CASE_E_CUSTOMER } from "./caseECustomer";
import { productAssets } from "@/mocks/productAssets";
import { WC_CHECKOUT_PATHS } from "./checkoutPaths";
import type { CheckoutContent } from "@/types/checkout";

/**
 * Workmen's Compensation over the D&O checkout (src/mocks/checkout.ts).
 * A function overlay: the mandate letter's first paragraph sits in an array,
 * so it's swapped by exact value; everything else merges as a DeepPartial.
 * Hrefs are already moved to /workmens-compensation-insurance before this applies.
 */
export const wcCheckoutOverlay: ContentOverlay<CheckoutContent> = (base) =>
  deepMerge(
    replaceExact(base, {
      ...WC_CASE_E_CUSTOMER,
      ...productAssets("wc"),
      "We, {company}, appoint BimaKavach Insurance Broking Pvt. Ltd. (IRDAI Registration No. 901) as our insurance broker for our Directors & Officers Insurance Policy.":
        "We, {company}, appoint BimaKavach Insurance Broking Pvt. Ltd. (IRDAI Registration No. 901) as our insurance broker for our Workmen's Compensation Insurance Policy.",
      // No BimaNetra on Workmen's Compensation.
      "As per IRDAI guidelines, KYC is mandatory to issue your policy. Upload your GST certificate or PAN card and BimaNetra will fill in your details.":
        "As per IRDAI guidelines, KYC is mandatory to issue your policy. Upload your GST certificate or PAN card and we'll fill in your details.",
    }),
    {
      // The card price is the premium; GST 18% goes on top (live: ₹616 + ₹110.88).
      summary: { productLines: ["Workmen's Compensation", "Insurance"], priceIncludesGst: false },
      // WC's own steps and paths (Primary → Project → Company → KYC → Review).
      paths: WC_CHECKOUT_PATHS,
      steps: { review: { lockedEditTip: "Primary details are locked once saved" } },
      // A cold open (no onboarding): Case E's customer and WC answers.
      fallbackValues: {
        fullName: "Raj Solanki",
        phone: "9724158360",
        email: "rsenterprise@gmail.com",
        business: "Crane Drivers",
        workers: "10",
        salary: "15,000",
        medicalCover: "Yes",
        medicalAmount: "₹25,000",
        policyPeriod: "12 Months",
      },
      success: {
        // WC's policy is issued on payment: no Risk Held Letter, no wait.
        policyOnPayment: true,
        riskHeld: {
          title: "Your Policy",
          body: "Your Workmen's Compensation policy is issued. Share it with anyone who asks, such as a client, a principal employer or a labour inspector.",
          preview: {
            title: "Insurance Policy",
            forLabel: "Workmen's Compensation Insurance Policy for {company}",
            backEyebrow: "Workmen's Compensation Insurance",
            backTitle: "Policy Wording",
          },
          imageAlt: "A preview of your policy",
          downloadToast: { title: "Opening your Document Vault", description: "We'll take you to BimaKendra's Document Vault, where your policy is kept safe." },
          whatsappToast: { title: "Sent to WhatsApp", description: "Your policy is on its way to +91 {phone}." },
        },
      },
    },
  );
