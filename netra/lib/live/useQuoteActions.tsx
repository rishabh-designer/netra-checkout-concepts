/**
 * Selecting a quote, matching the classic Quotes page's goToPayment: update the
 * quote, then open the L2 questions, checkout, or the Thank You page.
 * A Netra quote is first bought through the gateway, which re-reads the engine's
 * price and says where the customer goes next.
 */
import { useContext, useRef, useState, type MutableRefObject } from "react";
import { useRouter } from "next/router";
import StateContext from "@/StateContext";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import { UpdateQuotes } from "@/services/productService";
import { getL2QuestionsByProductId } from "@/services/questionService";
import { filterEnableData, resolveCompanyUuid, resolveQuoteUuid, saveQuoteSession } from "@/utils";
import { trackQuoteSelected } from "@/utils/analytics/mixpanel";
import L2QuestionModal from "@/component/v3/PolicyElements/L2QuestionModal";
import { BuyDetailsDrawer } from "@netra/components/features/quotes/BuyDetailsDrawer";
import { productUiFor } from "./product-ui";
import { BUY_DETAILS_COPY } from "./copy";
import { insurerIdOf, type ApiInsurer, type ApiQuote, type RawQuote } from "./quote-cards";
import { CLASSIC_KEYS, writeClassic } from "@netra/lib/storage";
import { DnoError, buyNetraQuote } from "@netra/lib/dno/api";
import type { NetraNextStep } from "@netra/lib/dno/types";
import { toast } from "react-toastify";

const CHOOSE_ERROR = "We couldn't open this quote. Please try again.";
const QUOTE_CHANGED = "This quote has just been updated. Please check the latest price and choose again.";

/** The Netra journey whose quotes are on the page. */
export interface NetraBuyContext {
  product: string;
  journeyId: string;
  /** Reloads the Netra quotes after one changed. */
  reload: () => void;
}

const queryValue = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || null;

export function useQuoteActions(netra?: MutableRefObject<NetraBuyContext | null>) {
  const router = useRouter();
  /* eslint-disable @typescript-eslint/no-explicit-any -- the site's contexts are untyped JS */
  const state = useContext(StateContext) as any;
  const purchase = usePurchaseFlow() as any;
  /* eslint-enable @typescript-eslint/no-explicit-any */
  const [busyId, setBusyId] = useState<string | null>(null);
  const [l2Open, setL2Open] = useState(false);
  const busy = useRef(false);

  const choose = async (id: string, raw: RawQuote) => {
    if (busy.current) return;
    busy.current = true;
    setBusyId(id);
    const priced = raw.kind === "priced";
    let object: ApiQuote | ApiInsurer = priced ? raw.quote : raw.insurer;
    const insurerId = insurerIdOf(raw);
    const insurerKey = priced ? raw.quote.netra?.insurerKey : undefined;
    const netraBuy = insurerKey ? netra?.current ?? null : null;
    let next: NetraNextStep | null = null;
    let netraQuoteUuid: string | null = null;
    try {
      if (netraBuy && insurerKey && priced) {
        const bought = await buyNetraQuote(netraBuy.product, netraBuy.journeyId, insurerKey);
        // The engine re-priced since the cards loaded: show the new price; the customer chooses again.
        if (bought.premium !== raw.quote.premium) {
          toast.info(QUOTE_CHANGED, { position: "top-right" });
          netraBuy.reload();
          return;
        }
        next = bought.next;
        netraQuoteUuid = bought.quote_uuid;
        // Checkout only for the insurers the gateway sends there; the L2 popup and later pages read this flag.
        object = { ...raw.quote, quote_item_uuid: bought.quote_item_uuid, isImmediatePurchaseAvailable: next === "purchase_flow" };
      }
      const pricedQuote = priced ? (object as ApiQuote) : null;
      state.setSelectedInsurer({ ...object, ...(priced ? raw.quote.insurer : {}), premium: pricedQuote?.premium });
      // A Netra quote's uuid comes from the gateway: the page URL may carry an older, classic quote's.
      const quote_uuid = netraQuoteUuid ?? resolveQuoteUuid(queryValue(router.query.quote_uuid), state.insurerQuoteDetails?.quote_uuid);
      // Every next page needs the quote's uuid; without one, say so rather than build a "null" URL.
      if (!quote_uuid) throw new Error("no quote_uuid");
      saveQuoteSession({ quote_uuid });
      writeClassic(CLASSIC_KEYS.selectedQuote, object);
      state.setSelectedQuote(object);
      trackQuoteSelected({ product: state.currentProduct, quote: object });
      const company_uuid = resolveCompanyUuid(queryValue(router.query.company_uuid), state.currentClient?.company_uuid);

      const details = await UpdateQuotes({ quote_uuid, quote_item_uuid: object.quote_item_uuid, insurerId });
      if (details?.id) {
        purchase.setAlternateContactPerson(!!(details.buyer_name || details.buyer_email || details.buyer_mobile));
        purchase.setAlternateContactPersonDetails({
          buyer_name: details.buyer_name || "",
          buyer_email: details.buyer_email || "",
          buyer_mobile: details.buyer_mobile || "",
        });
      }

      const progress = `/thank-you?status=progress&quote_uuid=${quote_uuid}&quote_item_uuid=${object.quote_item_uuid}`;
      // No premium ("Get Quote"): skip L2 questions and go to the request page.
      if (!pricedQuote || !pricedQuote.premium) {
        await router.push(`/thank-you?status=failed&quote_uuid=${quote_uuid}&quote_item_uuid=${object.quote_item_uuid}`);
        return;
      }
      // Netra: our team contacts the customer; no L2 questions or payment link.
      if (next === "rm_contact") {
        await router.push(`${progress}&next=rm_contact`);
        return;
      }
      const l2 = filterEnableData(
        await getL2QuestionsByProductId({
          productId: state.currentProduct?.id || state.insurerQuoteDetails?.product,
          insurerId,
        }),
      );
      state.setL2QuestionList(l2);
      if (l2.length) {
        setL2Open(true);
      } else if (pricedQuote.isImmediatePurchaseAvailable) {
        const params = new URLSearchParams();
        const uuid = netraQuoteUuid ?? (queryValue(router.query.quote_uuid) || quote_uuid);
        if (uuid) params.set("quote_uuid", uuid);
        if (company_uuid) params.set("company_uuid", company_uuid);
        await router.push(`/quotes/purchase-flow?${params.toString()}`);
      } else {
        await router.push(progress);
      }
    } catch (e) {
      // A navigation cancelled by another one isn't a failure.
      if ((e as { cancelled?: boolean } | null)?.cancelled) return;
      if (netraBuy && e instanceof DnoError && e.code === "quote_not_available") {
        toast.info(QUOTE_CHANGED, { position: "top-right" });
        netraBuy.reload();
        return;
      }
      console.error("[quotes] choose failed", e);
      toast.error(CHOOSE_ERROR, { position: "top-right" });
    } finally {
      busy.current = false;
      setBusyId(null);
    }
  };

  // The product's L2 questions: the design's drawer, or the classic popup (D&O, for now).
  const drawer = productUiFor(state.currentProduct).buyDrawer;
  const modals = drawer ? (
    <BuyDetailsDrawer open={l2Open} onClose={() => setL2Open(false)} copy={BUY_DETAILS_COPY} />
  ) : (
    <L2QuestionModal show={l2Open} handleClose={() => setL2Open(false)} enableMixpanelTracking />
  );

  return { choose, busyId, modals };
}
