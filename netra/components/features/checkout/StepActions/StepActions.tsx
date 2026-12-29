import { cn } from "@netra/lib/utils";
import styles from "./StepActions.module.css";
import { Button } from "@netra/components/ui/Button";
import { Checkbox } from "@netra/components/ui/Checkbox";

export interface StepCtaProps {
  /** `blockedTip`: tooltip while disabled. `tone`: "secondary" (orange) for the final CTA. */
  cta: { label: string; enabled: boolean; onClick: () => void; blockedTip?: string; tone?: "primary" | "secondary" };
  className?: string;
  /** Full width. */
  block?: boolean;
}

/** A checkbox the user must tick before the step's CTA is enabled. */
export interface StepConsentData {
  text: string;
  checked: boolean;
  onToggle: () => void;
  tone: "verify" | "review" | "info";
  /** Optional link after the text; clicking it doesn't toggle the checkbox. */
  link?: { label: string; onClick: () => void };
}

/** The step's main button, used in the form (web) and the checkout footer (mobile). */
export function StepCta({ cta, className, block }: StepCtaProps) {
  return (
    <Button arrow block={block} tone={cta.tone} className={className} disabled={!cta.enabled} blockedTip={cta.blockedTip} onClick={cta.onClick}>
      {cta.label}
    </Button>
  );
}

/** The checkbox that gates the step's CTA. */
export function StepConsent({ consent, variant, className }: { consent: StepConsentData; variant?: "footer" | "summary"; className?: string }) {
  return (
    <label className={cn(styles.consent, className)} data-tone={consent.tone} data-variant={variant}>
      <Checkbox size={variant === "footer" ? 12 : 16} className={styles.check} checked={consent.checked} onChange={consent.onToggle} />
      <span>
        {consent.text}
        {consent.link && (
          <>
            {" "}
            <button
              type="button"
              className={styles.link}
              onClick={(e) => {
                e.preventDefault();
                consent.link!.onClick();
              }}
            >
              {consent.link.label}
            </button>
          </>
        )}
      </span>
    </label>
  );
}
