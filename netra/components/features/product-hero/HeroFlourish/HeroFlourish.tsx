import styles from "./HeroFlourish.module.css";
import { DO_MARK_SRC } from "@netra/lib/images";

export interface HeroFlourishProps {
  src?: string;
}

/** Decorative D&O logo artwork in the hero's bottom-left corner. */
export function HeroFlourish({ src = DO_MARK_SRC }: HeroFlourishProps) {
  return (
    <div className={styles.stage} aria-hidden>
      {/* Lazy so phones, where the stage is hidden, never download it. */}
      <img src={src} alt="" className={styles.rings} loading="lazy" decoding="async" width={1384} height={1384} />
      <div className={styles.fade} />
    </div>
  );
}
