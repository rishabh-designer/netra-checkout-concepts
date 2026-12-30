/* eslint-disable @typescript-eslint/no-explicit-any -- the site's purchase flow context is untyped JS */
import { useContext } from "react";
import StateContext from "@/StateContext";
import { usePurchaseFlow } from "@/ContextAPI/PurchaseFlowContext";
import { productUiFor } from "@netra/lib/live/product-ui";
import { Cholamandalam_MS_General_Insurance_Quote, Future_Generali_India_Insurance_Quote, Go_Digit_General_Insurance_Quote, Magma_HDI_General_Insurance_Quote, isIciciLombardQuote } from "@/utils";

export type Any = any;

/** The classic purchase flow's state and actions, with the insurer rules the step forms need. */
export function usePurchase() {
  const p = usePurchaseFlow() as Any;
  const { selectedQuote, currentProduct } = useContext(StateContext) as Any;
  const insurer: string | undefined = selectedQuote?.insurer?.leadSchemaName;
  return {
    p,
    S: p.STEP_CONSTANTS as Record<"PRIMARY_DETAILS" | "PROJECT_DETAILS" | "COMPANY_DETAILS" | "KYC_DETAILS" | "REVIEW", string>,
    /** The standard checkout (the design's Workmen's Compensation and Fire): its own labels and field order. Off, D&O's. */
    standard: productUiFor(currentProduct).companyRow,
    /** Sole proprietor without a GSTIN: the classic forms (personal details and ID documents). */
    sole: !!p.isSoleProprietor && !p.isSoleHaveGST,
    isFutureGenerali: insurer === Future_Generali_India_Insurance_Quote,
    isGoDigit: insurer === Go_Digit_General_Insurance_Quote,
    isChola: insurer === Cholamandalam_MS_General_Insurance_Quote,
    isIcici: !!isIciciLombardQuote(selectedQuote),
    /** Magma insures a WC risk at a specific location only (no All India Coverage). */
    isMagma: insurer === Magma_HDI_General_Insurance_Quote,
  };
}
