/**
 * Live data and actions for the BimaNetra Thank You page: the chosen insurer, other quotes,
 * Get Payment Link, Rate Your Experience and choosing another quote (with analytics).
 */
import { formatInr, productDisplayName } from "@netra/lib/format";
import { useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";
import { resolveQuoteUuid } from "@/utils";
import {
  MIXPANEL_JOURNEY_TYPES,
  MIXPANEL_THANK_YOU_ACTIONS,
  trackThankYouPageAction,
  trackThankYouVisited,
} from "@/utils/analytics/mixpanel";
import useGetPaymentLink from "@/component/v4/CommonButtons/GetPaymentLinkButton/useGetPaymentLink";
import submitQuoteRating from "@/component/v4/RateExperienceCard/submitQuoteRating";
import type { LiveInquiry } from "@netra/components/features/gold-inquiry/GoldInquiryView";
import { toQuoteCards } from "./quote-cards";
import { useQuoteActions, type NetraBuyContext } from "./useQuoteActions";
import { findJourneyByCompany } from "@netra/lib/dno/journey";
import { DEFAULT_NETRA_PRODUCT } from "@netra/lib/dno/api";

const queryValue = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || null;

export function useLiveThankYou(): { live: LiveInquiry; quotesHref: string; modals: ReactNode } {
  const router = useRouter();
  const state = useContext(StateContext) as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  const product = state.currentProduct;
  const chosen = state.selectedInsurer;
  const priced = router.query.status !== "failed" && !!chosen?.premium;
  const journeyType = priced ? MIXPANEL_JOURNEY_TYPES.PRICING_ONLY : MIXPANEL_JOURNEY_TYPES.GET_QUOTE;
  const paymentLink = useGetPaymentLink({ journeyType });
  const quoteUuid = resolveQuoteUuid(queryValue(router.query.quote_uuid), state.insurerQuoteDetails?.quote_uuid);
  const quotesHref = quoteUuid ? `/quotes/?quote_uuid=${quoteUuid}` : "/quotes/";
  // Netra quotes chosen from Other Quotes are bought through the gateway, as on the Quotes page.
  const journey = findJourneyByCompany(state.currentClient?.company_id);
  const netraBuy = useRef<NetraBuyContext | null>(null);
  netraBuy.current = journey
    ? { product: journey.product ?? DEFAULT_NETRA_PRODUCT, journeyId: journey.journeyId, reload: () => void router.push(quotesHref) }
    : null;
  const { choose, modals: actionModals } = useQuoteActions(netraBuy);
  // Netra: our team contacts the customer to finish the purchase, so no payment link.
  const teamContact = router.query.next === "rm_contact";

  const visited = useRef(false);
  useEffect(() => {
    if (visited.current) return;
    trackThankYouVisited(product);
    visited.current = true;
  }, [product]);

  const { cards, raw } = useMemo(
    () => toQuoteCards(state.insurerQuote || [], [], { productIconSrc: product?.image, comparable: false }),
    [state.insurerQuote, product?.image],
  );

  // selectedInsurer is the chosen quote with its insurer's fields spread on top.
  const requested = chosen?.fullName
    ? {
        id: chosen.quote_item_uuid,
        insurer: chosen.fullName,
        logoSrc: chosen.image || "",
        sumInsured: chosen.helpTextValue || "",
        sumInsuredLabel: chosen.helpText || undefined,
        productIconSrc: product?.image,
        price: priced ? cards.find((c) => c.id === chosen.quote_item_uuid)?.price ?? formatInr(Number(chosen.premium)) : undefined,
        premiumInr: priced ? Number(chosen.premium) : undefined,
      }
    : null;

  const live: LiveInquiry = {
    requested,
    quotes: cards,
    productName: productDisplayName(product?.name),
    productHref: (PRODUCT_ROUTE_BY_SHORT_NAME as Record<string, string>)[product?.shortName] || "/",
    onChoose: (card) => {
      const rawQuote = card.id ? raw.get(card.id) : undefined;
      if (!card.id || !rawQuote) return;
      trackThankYouPageAction({ action: MIXPANEL_THANK_YOU_ACTIONS.OTHER_QUOTES_SELECTED, journeyType });
      choose(card.id, rawQuote);
    },
    onPaymentLink: teamContact ? undefined : paymentLink.request,
    sendingPaymentLink: paymentLink.isLoading,
    onRate: (rating) =>
      submitQuoteRating({
        quoteUuid: resolveQuoteUuid(queryValue(router.query.quote_uuid), state.insurerQuoteDetails?.quote_uuid),
        rating: rating.toLowerCase(),
        journeyType,
      }),
  };

  return {
    live,
    quotesHref,
    modals: (
      <>
        {paymentLink.modals}
        {actionModals}
      </>
    ),
  };
}
