# Conflicts between the Prototype and the Code

This file stays on this computer. It is outside the Code's repository. Last updated: 30 Dec 2026.

- **Prototype**: `web/`, port 9000. It wins on design.
- **Code**: `bk-web/`, port 3000. It wins on questions, saving and payment.
- The numbers do not change when a row moves to a different section.

**Netra products (D&O, E&O / PI, CGL):** 9 settled, 12 open, and BimaNetra does not start on the development server (7). Number 7 is the most important: until it is fixed, the research, the report and a personal Coverage Match cannot be tested with real data.

## 1. Netra products: open

| # | Product | Screen | Prototype | Code | What I did | Who decides |
|---|---|---|---|---|---|---|
| 1 | D&O | Form, Profile | Asks for Company PAN | No place to save it | Decided (30 Dec 2026): Company PAN stays in the design. It is added to the Code after the backend can save it | Backend |
| 4 | D&O, E&O, CGL | Quotes | Request Quote opens a NetraBot chat | No chat for requests | Kept the Code's action | Backend |
| 6 | E&O, CGL | All | Full BimaNetra | The engine supports D&O only | The BimaNetra look and the Risk form are built. The look is on for this computer only (`NEXT_PUBLIC_NETRA_UI_PRODUCTS=eo,cgl` in `.env.local`), and off for the live site. Research, the report and the bot's answers need the engine | Backend, then you |
| 26 | D&O | Risk report | Send to Inbox, Send to WhatsApp | Backend cannot send the report | Download only | Backend |
| 42 | PI | "Current Insurance Company" | Asked only after "Yes" | The backend also asks it after "No" | Kept (the Code wins on questions) | Backend |
| 46 | D&O | Report date | - | Backend does not send the date | Shows today's date | Backend |
| 48 | E&O / PI, CGL | Risk step (underwriting engine questions) | First step after the company popup | No place in the backend to save them | Added. Answers stay in the browser tab. They do not change quotes or the score | Backend |
| 49 | E&O / PI, CGL | Claims asked twice | Only "Prior Claims" (Risk). The 5-year question is hidden | "Any Claims or Incidents in the Last 5 Years?" (Cover) is saved and can affect quotes | Decided for now (30 Dec 2026): keep both questions. Address later. Discussed with the developer. Until then, a customer can give two answers that do not agree | Later: you, developer |
| 50 | E&O page (Errors & Omissions) | Risk step | - | This page has no questions and goes straight to thank-you | Not resolved (30 Dec 2026). Risk step not added there. The Professional Indemnity page has it. Option for the PM: send this page's customers through the Professional Indemnity form | PM |
| 51 | CGL | Type of Business list | "IT/ITES" style names | The backend sends "It/Ites" and also "IT/ITes including SAAS, PAAS companies" | Shown as the backend sends them. Two similar names can confuse the customer | Backend |
| 52 | D&O | Risk Report page, cover title | Serif italic | Anek italic (`RiskReportView_coverTitle`). Anek must never be italic | Not fixed. Use the serif face | Developer |
| 53 | D&O | Risk Report page, cover | A number score (82.4), four stat cards, Send to Inbox and Send to WhatsApp | A word ("Good"), only the figures the API sends, Download only | Not resolved. Sending: see 26. The stat cards need more data from the API | Backend |

## 2. Netra products: settled

The code for these is not committed yet.

| # | Product | Screen | Prototype | Code | What I did | Who decides |
|---|---|---|---|---|---|---|
| 3 | D&O, E&O, CGL | Quotes | Top Quote (called "Gold" in the code): a personalised card, first in the list. In D&O Case B it has an Unlock button | No separate card. Every priced quote shows its insurer and price. The highest Coverage Match comes first | Resolved by design (30 Dec 2026): the first card does the Top Quote's job. No Unlock button. Still open: the match is personal only when BimaNetra runs (see 6 and 7). Until then it uses the features common among the insurers' quotes | Design: decided. Personal match: backend |
| 5 | D&O, E&O, CGL | Quotes without a price | Coverage Match: resolved. The Prototype now matches the Code: no tag, no score in Key Features, last when sorting by match. Features: the Code now asks the backend for them (dev test: it sends them for some insurers, not all). With data, the card keeps today's look. With none (after loading), the card says "View Feature" and the popup says "No Features Available" in a grey box, with Coverages and Exclusions tabs hidden. Priced quotes unchanged: a failed load keeps "try again later". The Prototype still shows made-up features for these quotes | The backend sends features for some unpriced insurers only (D&O dev test: 4 of 7). The Code shows what came back | Coverage Match: Prototype changed to match the Code. Features: Code changed, Prototype not changed (you said so). The Prototype keeps its sample features, because it is a demo (30 Dec 2026) | - |
| 17 | D&O, E&O, CGL | Checkout and payment success page | Does not show Limit of Liability | The old page shows it when the backend sends it | Done (30 Dec 2026): a "Limit of Liability" line in the purchase summary for D&O, E&O and CGL only. Checkout uses the chosen quote's amount. After payment it uses the backend's `limit_of_liability`, else the quote's amount. No amount: no line. Tested only with sample data. Open: the line always says "Limit of Liability" and ignores the quote's own label (`sumInsuredLabel`), because the request named the line. Cyber is not built | Developer: confirm the backend amount on dev; confirm the label |
| 27 | D&O | Notify Me | Tells the customer when the report is ready | Backend cannot do this | Button renamed to "Report Status" (30 Dec 2026). The popup says to come back later, and offers to mail the quotes. Change back to "Notify Me" when the backend can send alerts | Name: decided. Alerts: backend |
| 28 | D&O, E&O, CGL | Report Score | A verified score | An estimate from the customer's answers. It can differ from the report | Decided (30 Dec 2026): keep "estimate", because no one checks the score against the report. Change to "verified" only when the backend sends a score from the report | Decided. Later: backend |
| 29 | All | Buy questions | New drawer | Same drawer, with the new date picker | Resolved. All products now use the drawer. The old popup is no longer used on the new quotes page | - |
| 34 | D&O, E&O, CGL | Buy questions with a date | New field | New date picker | Resolved. The old date picker is no longer used in the drawer | - |
| 47 | D&O | Quotes page, report ready while the page is open | "You're Upgraded!" | - | Fixed (30 Dec 2026): the page now asks for the report every 5 seconds, for up to 2 minutes, while it is being prepared (`pollReport`, same pattern as `pollNetraQuotes`). When the full report arrives, "We're Upgrading You!" becomes "You're Upgraded!" and "Report Status" becomes "View Risk Report", with no reload. An open "Report Status" popup stays open and says "Your report is ready". After 2 minutes, or on another error, the screen stays as before; an assisted report never upgrades. Tested only with sample data, not with real data, because BimaNetra does not start on the dev server (conflict 7) | Developer: test on dev once conflict 7 is fixed |
| 54 | D&O, E&O, CGL | Risk Report page, phone | The score badge and the four figures ran off the right edge | Fits | Fixed in the Prototype (30 Dec 2026): badge under the title, figures two by two. Phones only | - |

## 3. Other products and shared pages

| # | Product | Screen | Prototype | Code | What I did | Who decides |
|---|---|---|---|---|---|---|
| 2 | Fire | Checkout | Has a Property Details step | No such step, no place to save it | Not added | You, backend |
| 12 | WC, Fire | Checkout steps | Company and KYC are two steps | One step, Verification | Kept one step | You |
| 13 | All | Verification | Asks to agree to the broker letter here | Customer signs it on the dashboard after payment | Kept the Code's order | You, compliance |
| 14 | WC, Fire | Payment success | "Policy issued" straight after payment | Backend does not say so | Shows "issued" only when the policy copy exists | Insurer team |
| 15 | WC | Payment success | - | "You're covered from today." can be untrue if the policy starts later | Not changed | You |
| 16 | All | Review, disclaimer | "Price is final", "cover is held from date of payment" | The disclaimer says the opposite | Kept the Code's words | Compliance |
| 18 | All | Checkout, sole proprietor with no GST | New design forms | Old forms inside the new page | Kept the old forms (they work) | You |
| 19 | WC | Review after a page reload | Shows Project Details | Worker details are not loaded again | Section hides after a reload | Backend, developer |
| 20 | All | Text colours | Pale grey labels and placeholders, bright green | The developer made them darker, to read easily | Used the Prototype's colours (design wins). They are hard to read for some people. To go back: five colours in `netra/styles/scope.module.css` | You |
| 21 | All | Company popup | "Confirm Company" list with CIN | No such list in the data | Not added | Backend |
| 22 | All | Phone check | Resend code after 30 seconds | After 5 minutes | Kept 5 minutes, with a countdown | You, backend |
| 23 | Marine, Office, E&O page | After the company popup | Straight to thank-you, no phone check, no email | Same | Email added to the company popup (your email rule). Still no phone check | You |
| 24 | D&O, CAR, CPM | Product name above the headline | "Contractor's All Risk Insurance" | "Contractors All Risk Policy" (from the website content, also used by search engines) | Kept the website's names | Content team |
| 25 | PI, MBD, Office, CAR, EAR, CPM | Hero ticks | Some covers that the product page does not back | Page does not mention them. CPM page says riots are **not** covered | Ignore for now (30 Dec 2026): the content team will provide the final marquee ticks for every product page. Until then, these stay left out: PI privacy; MBD operator error, faulty design; Office money in transit; CPM riots. CAR, EAR, CPM say "fire", not "fire and lightning" | Content team |
| 30 | Thank-you, no-quote products | Figure (project value, gross profit) | Always shown | Lost after a page reload | Not shown | You |
| 31 | Product Liability, Crime | Quotes | Never quote | The development backend returns quotes | Shows them if they come | You |
| 32 | Fire and newer products | Compare | Offered | The old site blocks it for these products | Kept blocked | You |
| 33 | All | Support email | quotes@bimakavach.com | namaste@bimakavach.com | Kept the Code's | You |
| 35 | All | Line under the headline, hero ticks | Your words | Came from the website's content system | Your words are now in the code (`netra/lib/api/heroCopy.ts`). A change in the content system no longer changes these lines | Content team |
| 36 | Product Liability | Hero | No "Immediate Purchase" tag, "Get Quotes" | The backend marks it as Immediate Purchase | Shows the tag and "Get Quotes in 2 Minutes" | You, backend |
| 37 | Thank-you | Rate Your Experience | Bad, Fine, Good | Saves Bad, Good, Excellent | Kept the Code's three words, because they are saved | You |
| 38 | CAR | Sub-Category | Asks for it, marked with * | Marked with *, but the customer can continue without it | Not changed | You: make it required, or remove the * |
| 39 | CAR, EAR, CPM | Surrounding Property | Its own switch | Shows only when Third Party Liability is on | Kept the Code's rule | You |
| 40 | Fire | Returning customer changes Owner to Tenant | - | The old building value can still be sent | Not changed (it was there before) | Developer |
| 41 | Marine, Office, E&O page | Email in the company popup | Empty | Backend can know the email before the OTP | Filled in only for a signed-in customer. If not, a person who types a phone number could see the owner's email | You |
| 43 | MLOP | Red note under "No" for the existing policy | No note | Backend sends it | Kept | You |
| 44 | All | Success page on a phone, mandate letter not signed | Four steps at most | Five steps | The fifth step goes on a second line | You (design) |
| 45 | CAR, EAR, CPM | Terrorism, returning customer with no saved value | On, with an amount | Showed it on, but saved it only if the customer touched it | On, and saved | You |

## 4. Problems on the development server

| # | Product | Problem |
|---|---|---|
| 7 | D&O | BimaNetra does not start: `POST /netra/dno/pre/journeys` returns 403 |
| 8 | FLOP | The Fill Form save returns 403. Production returns 201 |

## 5. Pictures and options to confirm

| # | Product | Item |
|---|---|---|
| 9 | Fire | The Prototype uses placeholder card pictures |
| 10 | FLOP, MLOP | The indemnity options in the Prototype are my guess. The Code's real options stay |
| 11 | E&O | Two product pages exist: Professional Indemnity has questions, Errors & Omissions has none. Both also have an ad page (`/lp/`). The PM decides (see 50) |

## 6. Test tool note

- **55**: the simulation's journey id was not a UUID, so View Risk Report went back to `/quotes`. Real lead ids are UUIDs. A pending report must also make the quotes call return `report_pending`, because the Code clears "pending" when quotes arrive. Not a Code bug. The simulation is fixed.
