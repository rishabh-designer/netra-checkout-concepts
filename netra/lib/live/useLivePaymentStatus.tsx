"use client";

import { useContext, useEffect, useState } from "react";
import StateContext from "@/StateContext";
import { NEXT_IMAGE_BASE_URL } from "@/utils";
import { PRODUCT_ROUTE_BY_SHORT_NAME } from "@/config/productRoutes";
import usePaymentStatus from "@/component/v4/PaymentSection/usePaymentStatus";
import { POLICY_COPY_FILE, RISK_LETTER_FILE, downloadPolicyDocument, mandateSignHref } from "@/component/v4/PaymentStatusCard/policyActions";
import { RELATIONSHIP_MANAGER } from "@/component/v4/PaymentTalkExpertCard";
import type { LiveSuccess } from "@netra/components/features/checkout/SuccessView";
import type { PaymentStatus } from "@netra/components/features/checkout/SuccessBadge";
import type { QuoteCardData } from "@netra/types/quotesPage";
import { amountsFrom, splitGst } from "@netra/lib/gst";
import { quoteCard } from "./selected-quote";
import { CLASSIC_KEYS, isRecord, readClassic } from "@netra/lib/storage";

/* eslint-disable @typescript-eslint/no-explicit-any -- the site's contexts and API are untyped JS */
type Any = any;

const SUCCESS = "Success";

/** The classic status ("Success" | "Pending" | "In Progress" | "Failed") as the success screen's. */
export function screenStatus(status: string | undefined): PaymentStatus | undefined {
  if (!status) return undefined;
  if (status === SUCCESS) return "success";
  if (status === "Failed") return "failure";
  return "pending";
}

function dateOf(v: unknown): Date | undefined {
  if (!v) return undefined;
  const d = new Date(v as string);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

/** Client name: from the API, then this tab's session, then context. */
function useClientName(status: Any, client: Any): string {
  const [stored, setStored] = useState("");
  useEffect(() => {
    const client = readClassic(CLASSIC_KEYS.currentClient, isRecord);
    setStored(typeof client?.name === "string" ? client.name : "");
  }, []);
  return status?.currentClient?.name || stored || client?.name || "";
}

/**
 * Payment status page data. Reuses the classic usePaymentStatus logic and
 * builds the success screen's data. `status` is undefined while confirming;
 * `sectionProps` feed the classic PaymentSection for non-success states.
 */
export function useLivePaymentStatus() {
  const { paymentStatus, status, amount, sectionProps } = usePaymentStatus();
  const state = useContext(StateContext) as Any;
  const product = state.currentProduct;
  const policy = (paymentStatus as Any)?.policy_details || {};
  const name = useClientName(paymentStatus, state.currentClient);

  // In a fresh session the product is missing, so take it from the policy.
  const policyProduct = policy.product || policy.productId;
  const { setCurrentProductId } = state;
  useEffect(() => {
    if (!product && policyProduct) setCurrentProductId?.(policyProduct);
  }, [product, policyProduct, setCurrentProductId]);

  // The paid quote: the one chosen in this tab, else the insurer on the policy.
  const insurer = policy.insurer_details || (paymentStatus as Any)?.insurer_details;
  const quote: QuoteCardData | null =
    quoteCard(state.selectedQuote, product) ??
    (insurer
      ? {
          id: `insurer-${insurer.id ?? insurer.name}`,
          insurer: insurer.fullName || insurer.name || "",
          logoSrc: insurer.image || "",
          sumInsured: sectionProps.limitOfLiability || sectionProps.totalSumInsured || "",
          productIconSrc: product?.image || policy.productImage,
        }
      : null);
  const signHref = mandateSignHref(policy, product?.id || policyProduct);
  const months = policy.policy_period_in_months;

  const shown = screenStatus(status);
  const live: LiveSuccess = {
    loading: !shown,
    status: shown,
    // Failed payments: the same WhatsApp chat with an expert as the classic page.
    onExpert: () => window.open(RELATIONSHIP_MANAGER.contactLink, "_blank", "noopener"),
    quote,
    product: product
      ? { name: product.name, iconSrc: product.image, href: PRODUCT_ROUTE_BY_SHORT_NAME[product.shortName as keyof typeof PRODUCT_ROUTE_BY_SHORT_NAME] }
      : policy.policyName || policy.productImage
        ? { name: policy.policyName, iconSrc: policy.productImage }
        : undefined,
    company: state.currentClient?.companyName || (paymentStatus as Any)?.currentClient?.companyName,
    name,
    // No payment date on record means the payment just happened.
    paidAt: dateOf((paymentStatus as Any)?.payment_date) ?? new Date(),
    startDate: dateOf(policy.policyStartDate),
    endDate: dateOf(policy.policyEndDate),
    periodLabel: months ? `${months} Months` : undefined,
    amounts: amountsFrom({ premium: (paymentStatus as Any)?.premium, gst: (paymentStatus as Any)?.gst, stampDuty: (paymentStatus as Any)?.stamp_duty, total: amount || undefined }) ?? splitGst(Number(amount) || 0),
    limitOfLiability: sectionProps.limitOfLiability,
    signHref: signHref ?? undefined,
    onRiskLetter: policy.riskLetter ? () => void downloadPolicyDocument(policy.riskLetter, RISK_LETTER_FILE) : undefined,
    onPolicyCopy: policy.policyCopy ? () => void downloadPolicyDocument(policy.policyCopy, POLICY_COPY_FILE) : undefined,
    dashboardHref: "/dashboard/policies",
    rm: {
      name: RELATIONSHIP_MANAGER.name,
      photoSrc: `https://${NEXT_IMAGE_BASE_URL}/${RELATIONSHIP_MANAGER.image}`,
      body: RELATIONSHIP_MANAGER.description,
    },
  };

  return { status, live, sectionProps };
}
