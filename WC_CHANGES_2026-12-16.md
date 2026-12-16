# Workmen's Compensation (WC) - Changes, 16 Dec 2026

Status: uncommitted on `main` (last commit 6f15684). Read first: [CLAUDE.md](CLAUDE.md), [AGENTS.md](AGENTS.md), [PROJECT_STATE.md](PROJECT_STATE.md), [UX_COPY_CHANGES.md](UX_COPY_CHANGES.md), [../Context/frontend-component-guidelines.md](../Context/frontend-component-guidelines.md).

## Product
- New route `/workmens-compensation-insurance`, built on the D&O pages. Product switch in `src/lib/products.ts`; WC content overlays in `src/mocks/wc/*`.
- No Netra (no chatbot, no report). Cases: **E** new customer (mirrors C), **F** existing customer, phone 6261447476 (mirrors D, prefilled).
- Business types: [../Context/wc-business-types-live.md](../Context/wc-business-types-live.md). Live reference: bimakavach.com/workmens-compensation-insurance.

## Checkout (`src/mocks/wc/checkoutPaths.ts`, `useCheckout.ts`, `WcStepForm`)
- Buy drawer (right side) asks Sole Proprietor and GST. These choose a path: company, proprietor or trade-GST.
- Project: "All India Coverage" switch (on by default). Pincode fills State and City.
- Company: Pincode, Place and Date in one row.
- KYC: GST upload fills a locked GSTIN beside it. ID uploads fill a locked document number (OCR).
- Success: the policy is issued on payment. No risk letter and no next steps.

## Quotes and landing
- WC quotes: breadcrumb above the title; Need Help moves up.
- Landing: the product name switches between WC and D&O. Bottom-left logo uses the large Figma asset `public/media/wc/flourish.svg`.

## Shared UI
- Searchable dropdown (`SelectMenu`): you type in the field itself; rows wrap. Spec: Peetal DSL Figma `2EDDHIZGAlRvGgPbX3x0a8`, node 3207:54996.
- All scrollbars: the browser's thin bar, thumb in `--color-brand-primary-subtle`.

## Open
- Commit and push (account rishabh-designer).
- Check mobile layouts.
