# UX Copy Changes

A record of the copy audit (December 2026): where the words on screen no longer matched the product, and what they say now. All copy lives in `src/mocks/*`, so most changes are there.

**Status:** 34 resolved, 3 waiting on the Chatbot API (see [Later](#later)).

## House rules applied

- British English (personalise, customise, finalise).
- No em dashes; use " - ".
- Plain, contracted tone ("We can't", "Here's").
- No "best" or "recommend" (IRDAI).
- Straight apostrophes only.
- Title Case for field labels and buttons.
- Toasts and API-driven content (chatbot replies, policy details tabs) are out of scope.
- Only copy a customer can actually reach in some case is changed.

## Naming

| Before | After | Why |
|---|---|---|
| Gold Quote, Personalised Gold Quote | Personalised Quote | No card looks gold any more; one name everywhere. |
| Risk Report, customised Risk Report, BimaNetra Risk Report, our report, Risk Assessment Report | Customised Risk Report ("View Risk Report") | One document had six names. |
| Score tab, Business Health badge, risk score | Risk Report tab, Report Score badge | Three names for one score. |
| Ask BimaNetra, BimaNetra is reading your quotes | Ask NetraBot, NetraBot is reading your quotes | The assistant is NetraBot everywhere. |
| Coverages / Deductions | Coverages / Exclusions | "Deductions" clashed with Exclusions and Deductibles. |
| key lines | key features | Matches Key Features and Coverage Match. |

## Hero and onboarding

| Before | After |
|---|---|
| Get My Quote in 2 Minutes | Get Quotes in 2 Minutes |
| Your quote is being personalised / is personalised! | Your sum insured is being personalised / is personalised! (it pre-fills the sum insured, not a quote) |
| Sum Insured hint, Case B: Typical cover for a business like yours | Typical for businesses your size (same as Case A) |
| Enter your Legal Company Name / Select your Company | Enter Your Legal Company Name / Select Your Company |
| Enter a 10-digit mobile number | Enter your 10-digit phone number (hero, onboarding and checkout) |

## Quotes page

| Where | Before | After |
|---|---|---|
| Chat reply, Case B | Your Gold Quote is ready. Select Reveal Quote to see it. | Your Personalised Quote is ready. (with a Show Quote button that opens its details) |
| Chat starter question | What is the Gold Quote? | Removed |
| Case B card title | Your Personalised Gold Quote | Your Personalised Quote |
| Case B popup | ...opens up for Immediate Purchase once your customised Risk Report is ready. | ...gets its price and insurer once our report on your business is ready. Schedule a quick call with our experts, or share your details to get started. |
| Case B popup buttons | Proceed Online / Schedule A Call | Enter Details / Request a Call |
| Case B details drawer | A few quick questions and your Gold Quote is ready to buy. | A few quick questions to get your Personalised Quote started. |
| Case B chat, after questions | Tap Unlock Quote to see your Gold Quote. | Tap Request Quote and our experts will call you to finalise your Personalised Quote. |
| Case C banner | Schedule a Call | Book a Call |
| Sidebar banners | You're Upgraded! / We're Upgrading You! (Gold Quote) | Same titles, body now names the Personalised Quote |
| Compare, Sum Insured row | Different definition from the tooltip | "Sum insured" represents the absolute financial ceiling that an insurance company will pay out in the event of a valid claim. (same as the tooltip) |
| Unavailable features note | We are currently not able to display this information. Please try after some time. | We can't show these details right now. Please try again later. |

## Personalised Quote inquiry page

The route moved from `/quotes/gold-inquiry` to `/quotes/personalised-quote-inquiry`.

| Before | After |
|---|---|
| Gold Quote Unlocked! Sit Back While We Call You. | Personalised Quote Requested! Sit Back While We Call You. |
| UNLOCK GOLD QUOTE, Your Gold Quote Inquiry | Renamed to Personalised Quote |
| Thanks. We have saved your interest. Here is what is next: | Thanks, we've got your request. Here's what happens next: |
| (list item) | We'll finalise your quote with the insurer |
| Mail us | Mail Us |

The dial button keeps "Schedule a Call" by choice.

## Checkout and success

| Where | Before | After |
|---|---|---|
| Case D documents | {file} has been fetched from MCA. | {file} has been fetched. |
| Risk Held Letter popup title | Download your Risk Held Letter | Your Risk Held Letter ("View" stays: it opens the Dashboard) |
| Risk Held Letter preview | Risk Assessment Report | Customised Risk Report |
| Success headline | Your Policy Booking is Confirmed! | {name}, Your Policy is Confirmed! |

### Case C: GST and PAN

Case C has nothing on file, so the GST and PAN fields start locked and empty. They show loading while an uploaded GST certificate or PAN card is read, then fill read-only in purple with the green tick. Upload boxes lost their top and bottom padding, and the KYC column now has 16px between the upload box and the field below.

## Later

These depend on the Chatbot API or the policy details tabs, which come from the API:

- Ask box sample questions that use "recommend" or that the chat can't answer yet.
- Case B's "once we finish checking your records" in the policy details tabs.
