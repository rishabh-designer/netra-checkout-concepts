import type { BuyDetailsDrawerCopy } from "@netra/components/features/quotes/BuyDetailsDrawer";

/** The Buy drawer's chrome; its questions are the product's L2 questions from the site. */
export const BUY_DETAILS_COPY: BuyDetailsDrawerCopy = {
  title: "Just a Few More Details",
  closeLabel: "Close",
  continueLabel: "Continue",
};

/** An add-on value card's amount field (Fire's Building, Contents and Stock); the card's name, line and
 *  picture are the question's own. */
export const ADDON_COPY = {
  amountLabel: "Sum Insured",
  placeholder: "Amount in Rupees",
};

/** A product no insurer prices online (the site's Immediate Purchase off): the onboarding's last button. */
export const NON_INSTANT_COPY = {
  ctaLabel: "Get My Quotes",
};

/** CAR, EAR and CPM's two extra covers asked as Yes / No (the site's lines show in the tooltip). */
export const PROJECT_COVER_COPY = {
  terrorism: "Add Terrorism Cover?",
  thirdParty: "Add Third Party Liability?",
};

/** FLOP and MLOP's Fill Form fields asked inside the Policy step (the site's own labels elsewhere). */
export const FIRE_DETAILS_COPY = {
  pincodePlaceholder: "Enter Pincode",
  pincodeError: "Enter a 6-digit pincode",
  buildingType: "Building Type",
  buildingValue: "Building Value",
};
