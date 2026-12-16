import type { ContentOverlay } from "@/lib/overlay";
import type { FieldTips } from "@/types/fieldTips";

/**
 * Workmen's Compensation over the D&O field tooltips (src/mocks/fieldTips.ts).
 * Keys stay as D&O's (e.g. directorsCount) so the forms are unchanged; only the
 * tip text is about workers.
 */
export const wcFieldTipsOverlay: ContentOverlay<FieldTips> = {
  existingPolicy: "Whether you already hold a Workmen's Compensation policy with any insurer",
  claims5y: "Any workplace injury, death or compensation claim in the last 5 years",
  directorsCount: "Every worker this policy should cover",
  litigation: "Any open case filed by a worker or their family",
  policyPeriod: "How long the policy runs from its start date",
  business: "The work your workers do. It sets the rate insurers charge",
  workers: "Every worker this policy should cover",
  salary: "What each worker earns in a month, on average",
  medicalCover: "Pays your workers' medical bills after a workplace injury",
  medicalAmount: "The most the policy pays for one worker's medical bills",
};
