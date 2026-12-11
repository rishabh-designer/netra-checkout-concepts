import type { QuoteCase, QuoteModalContent } from "@/types/productPage";

/** The step the lead flow's onboarding opens on: Business (Profile is
 *  skipped, the hero took the name and number). */
export const LEAD_FIRST_STEP = 1;

/**
 * The onboarding as the lead flow runs it (Figma 2074:28637, 2075:29949):
 * the later steps lose `leadFlow.dropFields` (the PAN), and the email moves
 * from Profile to Risk, just before the sum insured. It's the customer's to
 * type (never prefilled), so it reads as a declaration: it doesn't wait on
 * the research, and turns green once filled.
 * Usage: const content = leadFlowContent(quoteModal);
 */
export function leadFlowContent(content: QuoteModalContent): QuoteModalContent {
  const drop = new Set(content.leadFlow.dropFields);
  const [profile, ...rest] = content.steps;
  const last = rest.length - 1;
  return {
    ...content,
    steps: [
      profile,
      ...rest.map((step, i) => ({
        ...step,
        cases: Object.fromEntries(
          Object.entries(step.cases).map(([id, qc]) => {
            const fields = qc.fields.filter((f) => !drop.has(f.key));
            if (i !== last) return [id, { ...qc, fields }];
            const fromProfile = profile.cases[id as keyof typeof profile.cases];
            const email = fromProfile.fields.find((f) => f.key === "email");
            if (!email) return [id, { ...qc, fields }];
            const at = fields.findIndex((f) => f.key === "coverage");
            const asked = { ...email, value: "", declared: true, helpText: content.leadFlow.emailHelp };
            fields.splice(at < 0 ? fields.length : at, 0, asked);
            // The demo shortcut (clicking the title) fills the email too.
            const demoEmail = fromProfile.demoFill?.email;
            const demoFill = demoEmail ? { ...qc.demoFill, email: demoEmail } : qc.demoFill;
            return [id, { ...qc, fields, demoFill } satisfies QuoteCase];
          }),
        ) as typeof step.cases,
      })),
    ],
  };
}
