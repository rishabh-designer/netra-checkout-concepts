import { deepMerge, replaceExact, type ContentOverlay, type DeepPartial } from "@/lib/overlay";
import { FIRE_CASE_G_CUSTOMER } from "@/mocks/fire/caseGCustomer";
import { ENGINEERING_ASSETS } from "./assets";
import { ENGINEERING, type EngineeringId } from "./products";
import { engineeringFields } from "./questions";
import type { QuotesPageContent } from "@/types/quotesPage";

/**
 * An Engineering product's Quotes page: only seen behind the OTP popup (no
 * insurer prices these online), so it holds no quotes.
 */
const overlay = (id: EngineeringId): ContentOverlay<QuotesPageContent> => (base) => {
  const { name, base: path } = ENGINEERING[id];
  const patch: DeepPartial<QuotesPageContent> = {
    header: { ctaLabel: "Mail Quotes" },
    phoneVerify: { body: "Hey {name}. Before we send your details to our experts, verify your phone number so we know it's you." },
    feed: {
      availableLabel: `{count} ${name} Quotes`,
      breadcrumb: [{ label: "HOME", href: path }, { label: name.toUpperCase(), href: path }, { label: "LIVE QUOTES" }],
    },
  };
  const named = deepMerge<QuotesPageContent>(replaceExact(base, { ...FIRE_CASE_G_CUSTOMER, ...ENGINEERING_ASSETS }), patch);
  return {
    ...named,
    detailsPanel: {
      ...named.detailsPanel,
      rows: [
        { label: "Full Name", value: "Meera Iyer", key: "fullName" },
        { label: "Phone Number", value: "9812045673", key: "phone", prefix: "+91" },
        { label: "Email Address", value: "accounts@iyertraders.in", key: "email" },
        ...engineeringFields(id).map((f) => ({ label: f.label, value: "", key: f.key, optional: true, unit: f.prefix })),
      ],
    },
    feed: { ...named.feed, quotes: [], quotesByCase: undefined },
  };
};

export const engineeringQuotesPageOverlays = { car: overlay("car"), ear: overlay("ear"), cpm: overlay("cpm") };
