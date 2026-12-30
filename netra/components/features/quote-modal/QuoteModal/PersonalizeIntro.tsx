"use client";

import { IndicatorBadge } from "@netra/components/ui/IndicatorBadge";
import { IkkatDivider } from "@netra/components/ui/IkkatDivider";
import { cn } from "@netra/lib/utils";
import type { QuotePersonalize } from "@netra/types/productPage";
import styles from "./QuoteModal.module.css";

/* Shows "being personalised" (with Skip) until the prediction is fetched. Skip stops the prediction. */
export function PersonalizeIntro({
  personalize,
  fetched,
  badge = true,
  onSkip,
}: {
  personalize: QuotePersonalize;
  fetched: boolean;
  /** Off, the divider shows alone. */
  badge?: boolean;
  onSkip: () => void;
}) {
  return (
    <>
      <IkkatDivider className={styles.fieldsDivider} />
      {badge && (
      <div className={cn(styles.personalize, fetched && styles.personalizeDone)}>
        <IndicatorBadge label="New" />
        <span className={styles.personalizeLabel}>
          {fetched ? personalize.doneLabel : personalize.pendingLabel}
        </span>
        {!fetched && (
          <button type="button" className={styles.personalizeSkip} onClick={onSkip}>
            {personalize.skipLabel}
          </button>
        )}
      </div>
      )}
    </>
  );
}
