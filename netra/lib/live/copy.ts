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

/** CAR, EAR and CPM's value and its extra covers (the classic block's own wording is in ProjectValue.js). */
export const PROJECT_VALUE_COPY = {
  terrorism: { title: "Terrorism", body: "Loss or damage caused by terrorism" },
  thirdParty: { title: "Third Party Liability", body: "Injury or damage to people outside the project", limitLabel: "Limit of Liability" },
  surrounding: { title: "Surrounding Property", body: "Damage to property near the construction site" },
  plant: { title: "Plant & Machinery", body: "Equipment being used at the construction site" },
};

/** A product no insurer prices online (the site's Immediate Purchase off): the onboarding's last button. */
export const NON_INSTANT_COPY = {
  ctaLabel: "Get My Quotes",
};

/** FLOP and MLOP's Fill Form fields asked inside the Policy step (the site's own labels elsewhere). */
export const FIRE_DETAILS_COPY = {
  pincodePlaceholder: "Enter Pincode",
  pincodeError: "Enter a 6-digit pincode",
  buildingType: "Building Type",
  buildingValue: "Building Value",
};
