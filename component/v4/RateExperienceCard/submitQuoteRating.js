import { toast } from "react-toastify";
import { createQuoteLeadSquareRequirement } from "@/services/quoteService";
import {
  MIXPANEL_THANK_YOU_ACTIONS,
  trackThankYouPageAction,
} from "@/utils/analytics/mixpanel";

/**
 * Saves a quote rating ("excellent" | "good" | "bad"). Resolves true on success.
 * Shared by RateExperienceCard and the BimaNetra Thank You page.
 */
export default async function submitQuoteRating({ quoteUuid, rating, journeyType = "" }) {
  if (!quoteUuid) {
    toast.error("Quote information not found. Please try again.");
    return false;
  }
  try {
    if (journeyType) {
      trackThankYouPageAction({
        action: MIXPANEL_THANK_YOU_ACTIONS.RATE_EXPERIENCE,
        journeyType,
      });
    }
    await createQuoteLeadSquareRequirement({
      quote_uuid: quoteUuid,
      action_type: "rate-your-experience",
      value: rating.charAt(0).toUpperCase() + rating.slice(1),
    });
    toast.success("Thank you for your feedback!");
    return true;
  } catch (error) {
    console.error("Error submitting rating:", error);
    toast.error("Failed to submit rating. Please try again.");
    return false;
  }
}
