"use client";

import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { QuoteCardData } from "@/types/quotesPage";
import { currentProduct, productFromPath, productStorageKey, type ProductId } from "@/lib/products";

// The case ids and their helpers live in a plain module (server pages use
// them too); re-exported here for the client code that imports them with
// the flow.
export type { QuoteCaseId, DoCaseId, FlowCaseId } from "@/lib/cases";
export { dataCase, isExistingCustomer, mirrorCase } from "@/lib/cases";
import type { FlowCaseId } from "@/lib/cases";

/** The result of one completed lead flow, carried onto the Quotes page. */
export interface QuoteFlowResult {
  companyName: string;
  caseId: FlowCaseId;
  /** The collected field map from the modal (name, type, business, …, reportInterest). */
  values: Record<string, string>;
  /** The Risk-Report Yes/No answer ("Yes" | "No" | ""). */
  reportInterest: string;
  /** Came through the lead flow (no Profile step, no PAN, email in Risk). */
  leadFlow?: boolean;
  /** The number still needs its OTP: the quotes page holds the skeleton
   *  and asks for it first. */
  verifyPhone?: boolean;
  /** The email passed its OTP (Mail Quotes): later sends skip the check. */
  emailVerified?: boolean;
  /** The quotes page's welcome popup (score or NetraBot) has shown: once a
   *  flow, not again on a return, a reload or Edit Details. A new flow or
   *  a case switch starts a fresh result, so it shows again there. */
  introSeen?: boolean;
}

interface QuoteFlowStore {
  result: QuoteFlowResult | null;
  setResult: (result: QuoteFlowResult | null) => void;
  /** The quote card whose price button started checkout. */
  selectedQuote: QuoteCardData | null;
  setSelectedQuote: (quote: QuoteCardData | null) => void;
  /** Checkout entries by field key (billing, company, KYC and upload names). */
  checkout: Record<string, string>;
  setCheckout: (values: Record<string, string>) => void;
  /** The saved flow has been read back (client only). Views that seed state
   *  from the flow wait for this, so a reload never flashes demo data. */
  hydrated: boolean;
}

interface Saved {
  result: QuoteFlowResult | null;
  selectedQuote: QuoteCardData | null;
  checkout: Record<string, string>;
}

/** One saved flow per product, so a tab moving between products never
 *  carries one product's flow into the other. D&O keeps the original key
 *  ("bimanetra.flow"); other products add a suffix ("bimanetra.flow.wc"). */
const STORAGE_KEY = "bimanetra.flow";
const flowKey = (product: ProductId) => productStorageKey(STORAGE_KEY, product);

/** Case B's Additional Details (the gated Gold Quote). They belong to one
 *  quote run: a new result clears them, so its first Get Quote opens the gate.
 *  Per product, like the flow (defaults to the current page's product). */
export const goldDetailsKey = (product: ProductId = currentProduct()) =>
  productStorageKey("bimanetra.goldDetails", product);

function readSaved(product: ProductId): Saved | null {
  try {
    const raw = window.sessionStorage.getItem(flowKey(product));
    return raw ? (JSON.parse(raw) as Saved) : null;
  } catch {
    return null;
  }
}

const QuoteFlowContext = createContext<QuoteFlowStore | null>(null);

/**
 * QuoteFlowProvider — holds the last completed lead-flow result, the quote the
 * user chose to buy and their checkout entries, so separate routes (Quotes,
 * Checkout) can render live data. Mounted in the root layout; it also saves to
 * sessionStorage, so a reload in the same tab keeps the customer's details.
 * Each product (from the route) has its own saved flow: moving to another
 * product's pages loads that product's flow in place of this one.
 * Usage: wrap {children} once.
 */
export function QuoteFlowProvider({ children }: { children: ReactNode }) {
  const product = productFromPath(usePathname());
  const [result, setResult] = useState<QuoteFlowResult | null>(null);
  const [selectedQuote, setSelectedQuote] = useState<QuoteCardData | null>(null);
  const [checkout, setCheckout] = useState<Record<string, string>>({});
  // The product whose saved flow the state holds (null before the first read).
  const [loadedFor, setLoadedFor] = useState<ProductId | null>(null);
  const hydrated = loadedFor === product;
  const startResult = useCallback(
    (next: QuoteFlowResult | null) => {
      try {
        window.sessionStorage.removeItem(goldDetailsKey(product));
      } catch {
        /* storage unavailable: nothing was saved */
      }
      setResult(next);
    },
    [product],
  );

  // Read the product's saved flow back before the first paint (a layout
  // effect), so the restored details replace the server render without a
  // visible swap. Runs again when the route moves to another product.
  useLayoutEffect(() => {
    const saved = readSaved(product);
    /* eslint-disable react-hooks/set-state-in-effect -- restore from storage (per product) */
    setResult(saved?.result ?? null);
    setSelectedQuote(saved?.selectedQuote ?? null);
    setCheckout(saved?.checkout ?? {});
    setLoadedFor(product);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [product]);

  useEffect(() => {
    // Only once the state is this product's: never write one product's flow under another's key.
    if (loadedFor !== product) return;
    try {
      window.sessionStorage.setItem(flowKey(product), JSON.stringify({ result, selectedQuote, checkout } satisfies Saved));
    } catch {
      /* storage unavailable (private mode): the flow just won't survive a reload */
    }
  }, [loadedFor, product, result, selectedQuote, checkout]);

  return (
    <QuoteFlowContext.Provider value={{ result, setResult: startResult, selectedQuote, setSelectedQuote, checkout, setCheckout, hydrated }}>
      {children}
    </QuoteFlowContext.Provider>
  );
}

/** Read/write the carried flow result. Falls back to a null result off-flow. */
export function useQuoteFlow(): QuoteFlowStore {
  const ctx = useContext(QuoteFlowContext);
  if (!ctx) throw new Error("useQuoteFlow must be used within a QuoteFlowProvider");
  return ctx;
}
