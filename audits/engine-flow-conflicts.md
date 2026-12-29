# Engine and L1 question conflicts - E&O and CGL

29 Dec 2026. Engine = underwriting engine proposal questions. L1 = the questions on bimakavach.com before the quote page.

## E&O (Professional Indemnity)

### Conflict: claims are asked twice

| Source | Step in prototype | Question | Answers |
|---|---|---|---|
| Engine | Risk | Prior Claims | No Prior Claims; 1 Claim More Than 3 Years Ago; 1 Claim in the Last 3 Years; 2+ Claims in the Last 3 Years; Active Unsettled Claim |
| Live L1 | Cover | Any Claims or Incidents in the Last 5 Years? | Yes / No |

- The customer can give two answers that conflict.
- The time bands differ: 3 years against 5 years.

**Status (29 Dec 2026):** the L1 question "Any Claims or Incidents in the Last 5 Years?" is now hidden in the E&O prototype. Only the engine's Prior Claims is asked. Nothing derives the 5-year answer yet, and the live site still asks both.

**Suggestion:** drop the 5-year question and derive it from Prior Claims.

| Prior Claims answer | 5-year answer |
|---|---|
| No Prior Claims | No |
| 1 or 2+ claims in the last 3 years | Yes |
| Active Unsettled Claim | Yes |
| 1 Claim More Than 3 Years Ago | Unknown - could be inside or outside 5 years |

**Open:** will insurers accept a derived answer? The last row needs either a new engine band or a follow-up question.

### Similar, not a repeat

**Nature of Services** (engine) and **Type of Business** (L1). One measures risk level, the other names the industry.

## CGL (Commercial General Liability)

No repeat between engine and L1. The CGL L1 has no claims question.

Within the engine, two questions overlap but ask different things:

- **Prior Claims:** claims history and severity.
- **3 or More Bodily Injury Claims in the Last 2 Years?** injury claims only.

## Caveat

Questions are as researched and built in the prototype (`web/src/mocks/eo/productPage.ts`, `web/src/mocks/cgl/productPage.ts`). Check the live forms again before changing anything.
