# BimaNetra UI

The BimaNetra redesign, ported from the design prototype
(`rishabh-designer/netra-checkout-concepts`). It is **not a separate journey**:
it replaces the UI of the site's existing pages, at their existing URLs,
behind a flag. The data, APIs, forms, OTP, KYC and payment are the site's own.

## Which products

Two lists in `netra/lib/ui-flag.ts`:

- `NETRA_FORM_ROUTES`: product pages with the new **form UI** (hero, company popup,
  onboarding). **Every product.** UI only: each product's own L1 questions, lead and company
  APIs. Each route must also be in `middleware.js`'s `config.matcher` (a test and a dev warning
  check it).
- `NETRA_LIVE_ROUTES`: products whose **whole journey** is new (quotes, checkout, thank-you,
  payment status). **Now: D&O, Workmen's Compensation, Fire, Product Liability, Crime, CAR, EAR, CPM, Fire LOP, Machinery Breakdown, Machinery LOP, Office Package and Marine.** Those pages serve every product at the same URL, so each
  asks `useNetraProduct()` and renders the classic page for any other product: the other
  products hand off from the new form to the classic quotes page, which verifies the number
  (OTP) as before. A quote opened from a link, before its product is known, starts on the
  classic page; a D&O quote then switches over once it has loaded.

### Products without Netra

`netra/lib/live/product-ui.ts` says how each product's pages look: BimaNetra's parts, or the no-Netra layout (the design
prototype's WC handover, 16 Dec). D&O has all of BimaNetra; every other product has none of it: no BimaNetra
banner on the hero, no engine panel beside the onboarding form, no Ask Netra or chat drawer, no welcome popup, Your Details as Profile alone (the
breadcrumb over the title, Need Help up top), Buy asks the product's L2 questions in the design's drawer
(`BuyDetailsDrawer`, on the classic L2 form), WC's company details in one row, and no Risk Held Letter
on the success page. WC's Project Details is the design's step (`ProjectStep`) on the classic purchase
flow's state; a sole proprietor without a GSTIN still gets the classic Verification forms. Quote cards show
their Top Coverages: Key Features and Coverage Match are D&O's (`keyFeatures`).

Fire (the prototype's other-products branch, 23 Dec) has the whole new journey too. Its Building, Contents and
Stock values (`fire-component` questions) are the design's add-on cards (`L1AddOn`, the classic form's
`controls.FireInput`), with each question's own name, line and picture; a two-way pick whose options carry a line
(Owner / Tenant) shows it under each option. The site's purchase flow has no property step for Fire, so its
checkout is Billing, Verification and Review (the design's Property Details step isn't built).

The other products from that branch keep the site's flow: Product Liability and Crime get quotes on dev, so they
have the quotes page, the Buy drawer and checkout; Engineering (CAR, EAR, CPM), Fire LOP, Machinery Breakdown,
Machinery LOP, Office Package and Marine get no quotes on dev and end on the thank-you page, which without a chosen
insurer says our experts will ask insurers, and goes back to the product page. A product that isn't sold online
(the site's Immediate Purchase off) has no "in 2 Minutes" on the hero and ends its onboarding on "Get My Quotes".
CAR, EAR and CPM's project value (`project-value`) and Machinery Breakdown's machinery value (`machinery-value`)
are drawn with the onboarding's fields (`L1ValueBlocks`, the classic form's `controls.ProjectValue` /
`controls.SectionContent`), storing the same answer keys: terrorism and third party liability as the design's
Yes / No toggles, surrounding property (only with third party liability) and plant & machinery as add-on cards.
Fire LOP and Machinery LOP ask the Fill Form's questions (no existing policy) inside the Policy step
(`L1FireDetails`, `controls.FireDetails`) and save them section by section with the classic FireForm's call.
The site's location and subsidiary counts (Product Liability's Buy drawer) are `L1LocationCounts`
(`controls.LocationCounts`).

Every product hero shows its cover chips from its own page's cover section ("What Does … Cover?", "What Is
Covered Under/In …?", "Inclusions Under …"), and its mark behind the page: the site's product card image where
there is one, else the product's own image.

### Onboarding steps per product

The step pills, title and panel tasks come from `netra/lib/live/product-steps.ts`: per product
route, each step's name and the L1 sections (`bk_l1_question.section`) it asks. The questions
API names steps only for D&O, so the others are named from their questions. Fire's are the design's (Business, Cover, Location, Claims). A section not
listed falls into the last step; a product not listed gets "Business", then "Final Details".

### Products without the underwriting engine

`netra/lib/uw/products.ts` lists what the engine does per product (D&O: prefill and report).
A product not listed gets the same form, without research claims in the onboarding: no Intelligence Engine panel beside the form (the design's WC: the form panel alone), no predicted
sum insured, and the Risk email after the questions. Adding a product there switches those on
once its partner API and answer mapping exist.

## What is swapped

| URL (unchanged) | New page | What's new / what's reused |
|---|---|---|
| Every product page (`/directors-and-officers-insurance/`, `/cyber-insurance/`, … all 23 in `config/productRoutes.js` + E&O) | `pages/netra-ui/product/<route>.tsx` | New hero and navbar. The classic page renders as is (head, canonical, JSON-LD, SEO sections, FAQ, footer) with its `ProductBannerSection` swapped through `ProductBannerOverride`, and its site header hidden through `HomeHeaderOverride` (the hero draws the prototype's `Navbar`, wired by `LiveNavbar` to the product list, login and dashboard; its Login opens `LoginModal`, "Welcome Back" (`PhoneOtpModal`): phone number, then OTP, through `useLoginFlow`, the flow the site's login popup runs). The hero's `LeadForm` takes the legal company name (MCA type-ahead on `company/get-probe-companies-list`, `useCompanySearch`) and opens the onboarding (`LiveOnboarding`, the prototype's `QuoteModal`): Profile (contact details, then the OTP in the "Welcome Back" popup over it, `PhoneOtpModal` on its code step: an addition, as the site verifies the number before it saves the company), then Business and Risk, the product's L1 questions (`L1QuestionForm` through its `Layout` and `controls` props: its answers, validation and saving, drawn with the onboarding's own fields by `L1Controls`; a question type with no control there, such as fire, machinery or file, stays classic in an island; the modal's button presses theirs; the sections the classic flow leaves to the quotes page are asked here too, as Risk, through its `askQuotePageSections` prop; the coverage question, `limitOfLiability`, moves from Business to the end of Risk, where its cover is predicted as in the design (`SumInsuredPrediction`: the "New" badge, "Approximating…" until Risk's research has played, then the cover with "Typical for businesses your size"; Skip leaves it to pick; a returning customer's own answer stands). The predicted cover is the D&O prefill's suggested sum insured (below); without one the question is left to pick; D&O's questions read in the design's words (labels, and no tooltip on the Yes/No ones), by `leadSchemaName`, from the onboarding content's Business and Risk fields: `questionCopy` in `netra/lib/api/pages.ts`, by route; other products keep the API's). Behind the modal, the Quotes page's skeleton (`QuotesBackdrop`). The steps and APIs are the classic form's, through `useLeadFlow`. |
| `/quotes/` | `pages/netra-ui/quotes/` | New quotes feed on real quotes (`useLiveQuotes`). When the quote fetch needs the visitor's number verified, `VerifyPhoneModal` draws the classic `ReviewConfirmModal`'s flow (`useReviewConfirmFlow`) in the same "Welcome Back" popup (`PhoneOtpModal`). Buy/Request reuses the classic actions (`useQuoteActions`: UpdateQuotes, L2 questions modal, routing). The left panel: Score first, then Profile; "Ready to Upgrade?" counts to 100%, then "You're Upgraded!" (the popup, then the medal in the Score tab) with the business's predicted Business Health and its key features (coverages only: the API lists no exclusions). The copy is the design's. The feed has no Gold Quote (no data for one). The score is a stand-in on the saved answers (claims, existing policy, turnover: `netra/lib/live/predictBusinessScore.ts`) until its API exists. The key features are worked out (`netra/lib/live/key-features.ts`): key coverages from the quotes' star features and key exclusions from the insurers' own exclusion lists (the covers API), most shared first, up to six of each, each quote scored against them (a coverage it leads with ticks green, an exclusion its policy lists shows red, the rest grey). The card reads "View 4 Key Features" with a Coverage Match tag (the quote API's `coverageMatchPercent` where sent, else the key features met; the feed sorts by it) and the popup ticks the ones it has. Compare is built from the same covers as the classic compare page (`liveCompareView`): Key Facts from the quotes, then a row per cover in each insurer's wording. Ask BimaNetra reads the business's own details, company and key features; its chips never name an insurer the page doesn't have. The popup's tabs are the classic "View All Features" data (`insurer-covers/v2/insurer-cover-group`, one request for the priced insurers, products with `viewAllFeatures` only: `netra/lib/live/insurer-covers.ts`); a quote with none shows the design's unavailable note. |
| `/quotes/purchase-flow/` | `pages/netra-ui/checkout/` | New layout, stepper and purchase summary; the step forms are the classic ones (`usePurchaseFlowPage`) in a classic island. On arrival or a reload a skeleton of the page (`CheckoutSkeleton`) holds for 1.2s; moving between steps doesn't show it. |
| `/quotes/risk-report/` (new, no classic page) | `pages/netra-ui/risk-report/` | The D&O company report in its own tab, as a document page (`RiskReportView`): opened by View Report on the quotes page with `?journey=<id>&back=<quotes path>`. Download is the UW engine's PDF. The prototype's Send to Inbox and Send to WhatsApp are left out until there's an API to send the report. |
| `/thank-you/` | `pages/netra-ui/thank-you/` | New inquiry screen on the selected quote; payment link and rating reuse the classic logic. |
| `/payment-status/` | `pages/netra-ui/payment-status/` | The new screen on the real order (`usePaymentStatus`) for paid, pending (orange) and failed (red) payments: pending and failed swap the RM card for a note (`PaymentNote`), skip the suggestions and open the disclaimer; failed offers Speak to an Expert (the classic WhatsApp link). No Retry Payment on pending (a retry could charge twice). A pending or failed payment with no quote to show keeps the classic screen. |

Not swapped (still classic): `/lp/*` landing pages, product category pages
(`/<product>/<category>/`), `/dashboard/**` (including shop-coverages quotes).

## The flag

`NEXT_PUBLIC_NETRA_UI`, read at **build time** (`netra/lib/ui-flag.ts`):

| Value | Behaviour |
|---|---|
| `off` (production default) | Classic UI only; `/netra-ui/*` pages build as 404. |
| `preview` (development default) | Classic by default; `?netra_ui=1` opts a browser in, `?netra_ui=0` out (cookie `netra_ui`, 30 days). |
| `on` | New UI by default; `?netra_ui=0` still switches a browser back. |

`middleware.js` rewrites a swapped URL to its `/netra-ui/*` page, so the
address bar, links and query strings never change. Direct requests to
`/netra-ui/*` are 404. The Dockerfile takes it as a build arg
(`--build-arg NEXT_PUBLIC_NETRA_UI=preview` for staging; it defaults to `off`).
The engine products are turned on per build with `NEXT_PUBLIC_NETRA_PRODUCTS`
(`netra/lib/uw/products.ts`; default `dno`), in step with the gateway's `NETRA_PRODUCTS`.
The site holds no engine key: every engine call goes through the gateway.

Switching a product on: add its route to `NETRA_LIVE_ROUTES` and to
`middleware.js`'s `config.matcher` (it lists only live products, so other
product pages never run the middleware; development warns when one is
missing). Its page and product route already exist for all 23. A brand-new product also
needs `PRODUCT_ROUTE_BY_SHORT_NAME`, a `middleware.js` matcher entry (a dev
warning lists any that are missing) and a `pages/netra-ui/product/<route>.tsx`
(copy any of the existing three-line files).

## Where things live

| Path | What |
|---|---|
| `pages/netra-ui/**` | The new pages (thin: `getStaticProps` + a view) |
| `netra/lib/live/` | The live-data layer: adapters from the site's contexts and APIs to the new views (`useLiveQuotes`, `useQuoteActions`, `useLiveThankYou`, `useLivePaymentStatus`, `quote-cards.ts`, `selected-quote.ts`, `product-page.tsx`) |
| `netra/lib/api/pages.ts`, `product-page.ts` | `getStaticProps` loaders for the new UI's own copy, and the flag gate (`staticPage`) |
| `netra/lib/api/*.ts`, `netra/mocks/` | The new UI's copy and its **dummy content** (see below) |
| `netra/components/{ui,features,layout,icons}` | Components (a folder per component, CSS Modules) |
| `netra/components/flow` | The new-UI half of each flow page, plus `FlowLoading`. `pages/netra-ui/*` loads these, and the classic page they replace, with `next/dynamic`, so a journey downloads only the UI it shows. Import them only that way. |
| `netra/styles/scope.module.css` | Design tokens and base styles, scoped to `<NetraShell>`. Stacking uses the `--z-*` layer tokens there, not raw numbers. |
| `netra/lib/frame-loop.ts`, `netra/lib/hooks/useOnScreen.ts` | One shared animation-frame loop, and an in-view check: animations and timers pause when nobody can see them. |
| `public/bimanetra/` | The new UI's own images and media, referenced through `netraImage()` (`lib/images.ts`), so moving them to the site's image server is a one-line change. Anything the site already has (insurer logos, expert photos, the logotype) comes from the site's image server through `siteImage()` / `insurerLogoSrc()` in the same file: don't copy it in here |

## Lead flow (the default start)

From the design prototype's 11 Dec change ("name and phone first, company popup, OTP before
quotes"). The product hero's `LeadForm` starts with `start="lead"` (default); `start="company"`
keeps the company-first start described above.

| Step | Where | Site API (unchanged) |
|---|---|---|
| Full name + phone in the hero | `LeadForm` | Get My Quote opens `LiveOnboarding` with `contact`; it saves the lead through `useLeadFlow.postData(undefined, given)` (`user-company/create-user-and-send-otp-website`, no email). If the site asks for a code (no `user` in the answer), the "Welcome Back" OTP popup shows; ‹ there goes back to the hero |
| Company popup | `CompanyPopup` | A returning customer picks one of `user.companies` or "Add a New Company"; a new customer types or picks the legal name (MCA type-ahead). Continue saves it through `useLeadFlow.handleStepTwoContinue` (`user-company/create-or-update-company`). ‹ goes back to the hero |
| Business, Risk | `LiveOnboarding` → `QuoteModal` (`firstStep={1}`, `dismissible={false}`) | No Profile step; no ×, Esc or scrim close (‹ steps back to the popup). The D&O prefill runs as before (an own company uses its stored CIN) |
| Email on Risk | `LiveOnboarding` (`L1BeforeCoverageContext`, just above the sum insured) | Never prefilled. Saved on the company when Risk is submitted (`create-or-update-company` with the company id and email: the site keeps it only when the customer has no email yet) |
| "Before You Insure" | `useLiveQuotes` (`phone-check.ts`) | The onboarding marks the hand-off; the quotes page keeps the skeleton and asks for the OTP (`VerifyPhoneModal`: `auth/send-mobile-otp`, `auth/otp-verify`) while the visitor has no login. ‹ goes back to the product page. Already signed in (e.g. verified for the D&O prefill): no check |

Your Details on the quotes page lists Full Name, Phone Number and Email Address (from the
customer) above the answers.
Its Edit Details opens `EditDetailsDrawer`: the design's drawer from the left (`SideDrawer`
`placement="left"`), on the classic prefilled L1 edit form (same answers, save and re-quote),
drawn with the onboarding's fields.
A business with no score (no key features to score against) gets `BotIntro` instead of the
score popup, once per visit: NetraBot and a chat that plays itself (`detailsPanel.botIntro`).

As every product, the number is verified only on the quotes page. The engine prefill on Business
runs before that, through the gateway: the company save (`create-or-update-company`, sent with
`netraProduct`) returns a short-lived token for the lead (`netra.token`, 2 hours), sent as
`X-Netra-Token` to `POST /netra/{product}/pre/journeys` and `GET .../pre/journeys/{lead id}/prefill`.
That token reaches only that lead's prefill; the gateway caps new pre-OTP journeys per IP, on top of
the engine's per-clientRef caps and daily budget. After the OTP the quotes page starts the
customer's own journey (`POST /netra/{product}/journeys`), which reuses the company report the
prefill fetched, and reads the report with the login.

Known gaps: the email from Risk skips the site's email domain check and verification mail, and
isn't saved for a customer who already has one.

Shared with the classic pages (extracted so nothing is copied):
`usePurchaseFlowPage`, `usePaymentStatus`, `useGetPaymentLink`,
`submitQuoteRating`, `EditDetailsModal`, `ProductLeadForm`, `useLeadFlow`, `useLoginFlow`, `useReviewConfirmFlow`,
`policyActions` (`openPolicyDocument`, `mandateSignHref`), `RELATIONSHIP_MANAGER`,
`PRODUCT_TRUST_STATS`, `productBreadcrumbs`.

## Quotes page extras

- **Mail Quotes** (`useMailQuotes`): the email is checked by OTP with the classic flow
  (`useReviewConfirmFlow`: `sendOTPToMail`, `verifyMailOTP`), once: an address already verified on
  the account skips the check. The quotes go out with `sendPricingQuoteEmail`, then the popup shows
  "sent" (`MailQuotesSent`; its video isn't exported yet, so the poster shows, dithered).
- **Notify Me** (Score tab, D&O, while the company's report is still being prepared, in place of
  View Report): **UI only for the WhatsApp step**. The popup says the quotes were sent to WhatsApp,
  but nothing is sent: there's no API for it yet. Its Send to Mail is real (the Mail Quotes path).
- **Welcome popup** (score or NetraBot): once per quote flow (`intro-seen.ts`, per quote_uuid in
  this tab's session), not again on a return, a reload or Edit Details.

## Live data and dummy content

Views take a `live` prop with the real data; the pages always pass it.
Only what the site has no backend for yet stays dummy:

- the BimaNetra research scan, risk score, Gold Quote and NetraBot chat (its answers are worked out on the page from the live quotes),
- "Your Personalised Suggestions" on the success screen (link to real product pages),
- the features drawer and score tab copy (written for D&O),
- the product hero's "Personalise my quote with BimaNetra" banner, its Know More copy and the onboarding's Intelligence Engine panel (its research scan plays, but nothing is researched: the questions are the site's own), and the coverage chips and artwork (D&O only).

Mail Quotes is the site's Email Quotes (`useEmailQuote`, shared with the
classic `EmailQuoteButton`, on the journey's quote_uuid).

## Engine prefill and company report (gateway Netra routes)

D&O runs the same steps and site APIs as every product (L1 questions, L1
answers, quotes, L2, checkout, payment). The engine adds only two reads, both through the
gateway's `/netra/{product}/...` routes (`netra/lib/dno/api.ts`):

| Step | Where | Call |
|---|---|---|
| Company save (lead) | `useLeadFlow` | Sent with `netraProduct` (the product's engine key from `lib/uw/products.ts`); the response's `netra` is the pre-OTP token, or null when the prefill can't run. The journey id is the lead's `lead_prospect_id` |
| Business, before the questions show | `useDnoPrefill` | `POST pre/journeys`, then `GET pre/journeys/{id}/prefill` with the token, every 5 s for up to 2 min (picks read "Fetching…" and the research scan loops). Company type, type of business and turnover fill the L1 answers that are still empty (`prefillAnswers` maps the partner values to the L1 options by their text); the suggested sum insured becomes the Risk step's predicted cover. Anything unknown is left for the user. |
| Quotes page, after the OTP | `useLiveQuotes` | `POST journeys` with the company_uuid (the customer's journey; it reuses the prefill's report), when this tab saw the company's journey |
| Quotes page, Score tab → `/quotes/risk-report/` (new tab) | `RiskReportView` | `GET report` and `GET report/pdf` with the login (View Report opens the report as a document page with Download); "still being prepared" until the underwriting engine has generated it |

- Only for a company picked from the MCA search, or a returning customer's company
  with a stored CIN. If the prefill fails or times out, the questions show empty,
  as for any other company. There's no OTP here: as every product, the number is
  verified on the quotes page.
- Coverage Match on the quote cards is the site's quote API's
  `coverageMatchPercent` on each quote.
- The browser calls the gateway (`NEXT_PUBLIC_REST_URL`), which holds the engine key and signs
  each engine call. The site has no engine route or secret of its own.
- Error codes come as the gateway's `code` or the engine's `error` (`DnoError.code`); a turned-off
  product is `product_not_supported`, an expired pre-OTP token `netra_token_invalid`. Either way the
  questions show without a prefill.

## Styling rules

- All styles are CSS Modules. Tokens (`--color-*`, `--spacing-*`, …) come from
  `.root` in `scope.module.css`, rendered by `<NetraShell>`; every new view
  renders inside it.
- **Classic islands**: a classic component rendered inside a new view (forms,
  step forms) goes in an element with `data-classic`. The scope's resets skip
  it and it gets the site's body typography. react-bootstrap modals portal to
  `body`, outside the scope, so classic modals need nothing.
- New-UI portals use `usePortalTarget()` (`lib/portal.ts`), not `document.body`,
  or they lose the tokens.
- The site's `v3-custom.css` forces Anek on `button, h1–h6, p, a, li` with
  `!important`. If a rule sets `font-family`, also set `--el-font` to the same
  value.
- Fonts are the site's own Anek Latin and Instrument Serif; don't add `next/font` copies.
