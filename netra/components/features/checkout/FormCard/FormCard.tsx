import type { ReactNode } from "react";
import { ToggleSwitch } from "@netra/components/ui/ToggleSwitch";
import styles from "./FormCard.module.css";

export interface FormCardProps {
  banner: string;
  bannerIconSrc: string;
  sectionTitle: string;
  /** "Buy in Another Person's Name": live on Billing, hidden elsewhere. */
  otherPerson?: { label: string; checked: boolean; onChange: (on: boolean) => void };
  children: ReactNode;
}

/** A checkout step's form: a caution banner, then the section title (with the other-person switch) over the fields. */
export function FormCard({ banner, bannerIconSrc, sectionTitle, otherPerson, children }: FormCardProps) {
  return (
    <section className={styles.card}>
      <p className={styles.banner}>
        <img src={bannerIconSrc} alt="" aria-hidden className={styles.bannerIcon} />
        {banner}
      </p>
      <div className={styles.body}>
        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>{sectionTitle}</h2>
          {otherPerson && (
            <div className={styles.chip}>
              <ToggleSwitch size="sm" label={otherPerson.label} checked={otherPerson.checked} onChange={otherPerson.onChange} />
            </div>
          )}
        </div>
        <hr className={styles.divider} />
        {children}
      </div>
    </section>
  );
}
