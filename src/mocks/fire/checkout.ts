import { deepMerge, replaceExact, type ContentOverlay } from "@/lib/overlay";
import { WC_CHECKOUT_PATHS } from "@/mocks/wc/checkoutPaths";
import { FIRE_CASE_G_CUSTOMER } from "./caseGCustomer";
import { productAssets } from "@/mocks/productAssets";
import type { CheckoutContent, CheckoutField, WcCheckoutContent, WcPathId, WcStepContent } from "@/types/checkout";

/**
 * Fire over the D&O checkout (src/mocks/checkout.ts). The paths are
 * Workmen's Compensation's, with its worker step swapped for the insured
 * property's address.
 */

const field = (key: string, label: string) => {
  const found = WC_CHECKOUT_PATHS.byPath.company.project.fields.find((f) => f.key === key) as CheckoutField;
  // Asked always here: there's no "All India" switch for a building.
  return { ...found, label, showIf: undefined };
};

const PROPERTY: WcStepContent = {
  title: "Property Details",
  banner: "Please enter the correct details. These details will affect your policy premium.",
  sectionTitle: "Property Address",
  reviewTitle: "Property Details",
  otherPerson: "hidden",
  fields: [
    field("riskAddress", "Property Address"),
    field("riskPincode", "Pincode"),
    field("riskState", "State"),
    field("riskCity", "City"),
  ],
  groups: [{ keys: ["riskAddress", "riskPincode", "riskCity", "riskState"], trio: ["riskPincode", "riskCity", "riskState"] }],
};

const paths = WC_CHECKOUT_PATHS.byPath;
const FIRE_PATHS: WcCheckoutContent = {
  ...WC_CHECKOUT_PATHS,
  stepperLabels: { ...WC_CHECKOUT_PATHS.stepperLabels, project: "Property" },
  byPath: Object.fromEntries(
    (Object.keys(paths) as WcPathId[]).map((id) => [id, { ...paths[id], project: PROPERTY }]),
  ) as WcCheckoutContent["byPath"],
};

export const fireCheckoutOverlay: ContentOverlay<CheckoutContent> = (base) =>
  deepMerge(
    replaceExact(base, {
      ...FIRE_CASE_G_CUSTOMER,
      ...productAssets("fire"),
      "We, {company}, appoint BimaKavach Insurance Broking Pvt. Ltd. (IRDAI Registration No. 901) as our insurance broker for our Directors & Officers Insurance Policy.":
        "We, {company}, appoint BimaKavach Insurance Broking Pvt. Ltd. (IRDAI Registration No. 901) as our insurance broker for our Fire Insurance Policy.",
      "As per IRDAI guidelines, KYC is mandatory to issue your policy. Upload your GST certificate or PAN card and BimaNetra will fill in your details.":
        "As per IRDAI guidelines, KYC is mandatory to issue your policy. Upload your GST certificate or PAN card and we'll fill in your details.",
    }),
    {
      summary: { productLines: ["Fire", "Insurance"], priceIncludesGst: false },
      paths: FIRE_PATHS,
      steps: { review: { lockedEditTip: "Primary details are locked once saved" } },
      fallbackValues: {
        fullName: "Meera Iyer",
        phone: "9812045673",
        email: "accounts@iyertraders.in",
        propertyType: "Office premises",
      },
      success: {
        policyOnPayment: true,
        riskHeld: {
          title: "Your Policy",
          body: "Your Fire Insurance policy is issued. Share it with anyone who asks, such as your bank or your landlord.",
          preview: {
            title: "Insurance Policy",
            forLabel: "Fire Insurance Policy for {company}",
            backEyebrow: "Fire Insurance",
            backTitle: "Policy Wording",
          },
          imageAlt: "A preview of your policy",
          downloadToast: { title: "Opening your Document Vault", description: "We'll take you to BimaKendra's Document Vault, where your policy is kept safe." },
          whatsappToast: { title: "Sent to WhatsApp", description: "Your policy is on its way to +91 {phone}." },
        },
      },
    },
  );
