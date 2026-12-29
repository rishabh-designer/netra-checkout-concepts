import { SUPPORT_PHONE_LINK, SUPPORT_WHATSAPP_LINK } from "@/constant";
import type { GoldInquiryContent } from "@netra/types/goldInquiry";
import { netraImage, EXPERT_AVATARS_SRC } from "@netra/lib/images";

const EXPERT_PHONE = SUPPORT_PHONE_LINK;

/** Mock content for the Gold Inquiry page. */
export const mockGoldInquiryContent: GoldInquiryContent = {
  headerCtaLabel: "Speak to an Expert",
  expertHref: EXPERT_PHONE,
  backLabel: "Back to Quotes",
  backHomeLabel: "Back to Home",
  breadcrumb: [
    { label: "HOME", href: "/" },
    { label: "{product}", href: "{productHref}" },
    { label: "LIVE QUOTES", href: "/quotes/" },
    { label: "UNLOCK GOLD QUOTE" },
  ],
  title: "Gold Quote Unlocked! Sit Back While We Call You.",
  intro: "Thanks. We have saved your interest. Here is what is next:",
  steps: [
    "Your quote will be locked for 45 days",
    "We will finalise your quote with the insurance company",
    "Our IRDAI-certified Bima Expert will call you to complete your purchase",
  ],
  tickSrc: netraImage("media/gold-inquiry/ticker.svg"),
  questions: { text: "Have questions? Reach out to us on {email}", email: "namaste@bimakavach.com" },
  inquiry: {
    title: "Your Gold Quote Inquiry",
    ctaLabel: "Speak to an Expert",
    policyLabel: "Insurance Policy",
    policyValue: "Directors & Officers Insurance",
    sumInsuredLabel: "Sum Insured",
  },
  otherQuotes: { title: "{total} Alternative Quotes for This Policy", prevLabel: "Previous quotes", nextLabel: "More quotes" },
  needHelp: {
    title: "Need Help?",
    subtitle: "For any assistance, contact our IRDAI-certified Bima Experts",
    avatarsSrc: EXPERT_AVATARS_SRC,
    avatarsAlt: "BimaKavach insurance experts",
    contacts: [
      { label: "Mail us", href: "mailto:namaste@bimakavach.com", iconSrc: netraImage("media/gold-inquiry/mail.svg") },
      { label: "WhatsApp Us", href: SUPPORT_WHATSAPP_LINK, iconSrc: netraImage("media/gold-inquiry/whatsapp.svg") },
      { label: "Schedule a Call", href: EXPERT_PHONE, iconSrc: netraImage("media/gold-inquiry/call.svg"), primary: true },
    ],
  },
  quoteRequest: {
    breadcrumbCurrent: "REQUEST QUOTE",
    title: "Quote Requested! Sit Back While We Call You.",
    steps: [
      "We will ask {insurer} for your price",
      "Our IRDAI-certified Bima Expert will call you with the quote",
      "Once it is in, your quote will be locked for 45 days",
    ],
    expertSteps: [
      "Our experts will ask insurers for your price",
      "Our IRDAI-certified Bima Expert will call you with the quotes",
      "Choose the one you want and we'll help you buy it",
    ],
    pricedSteps: [
      "{insurer} has priced your cover at {price}",
      "Our IRDAI-certified Bima Expert will call you to finish the insurer's checks",
      "Once they're done, your quote will be locked for 45 days",
    ],
    priceLabel: "Quoted Price",
    inquiryTitle: "Your Quote Request",
    paymentLinkLabel: "Request Payment Link",
    insurerLabel: "Insurer",
    statusLabel: "Quote Status",
    statusValue: "Requested",
  },
  rate: {
    title: "Rate Your Experience",
    subtitle: "Your rating will help us do better",
    badgeSrc: netraImage("media/gold-inquiry/rate-badge.png"),
    // The values the backend records (RateExperienceCard): Excellent, Good, Bad.
    options: ["☹️ Bad", "😀 Good", "🤩 Excellent"],
    submitLabel: "Submit Feedback",
    submitBlockedTip: "Pick a rating first",
    thanks: "Thanks! Your feedback helps us do better.",
  },
};
