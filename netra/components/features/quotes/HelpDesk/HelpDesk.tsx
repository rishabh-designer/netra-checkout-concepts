import type { NeedHelpContent } from "@netra/types/quotesPage";
import styles from "./HelpDesk.module.css";

export interface NeedHelpCardProps {
  content: NeedHelpContent;
}

/** "Need Help?" card in the quote feed's top section, with a tap-to-call button. */
export function NeedHelpCard({ content }: NeedHelpCardProps) {
  const tel = content.phone.replace(/[^+\d]/g, "");
  return (
    <div className={styles.card}>
      <div className={styles.top}>
        <div className={styles.text}>
          <p className={styles.title}>{content.title}</p>
          <p className={styles.sub}>{content.subtitle}</p>
        </div>
        <img loading="lazy" decoding="async" src={content.avatarsSrc} alt={content.avatarsAlt} className={styles.avatars} />
      </div>
      <a href={`tel:${tel}`} className={styles.phone}>
        <span>{content.phone}</span>
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden>
          <path
            d="M5.5 3.2 6.7 5a1 1 0 0 1-.2 1.3l-.9.7a7 7 0 0 0 3.4 3.4l.7-.9a1 1 0 0 1 1.3-.2l1.8 1.2a1 1 0 0 1 .3 1.3l-.6 1c-.3.5-.9.8-1.5.7C7.6 13.6 2.4 8.4 1.5 3.8 1.4 3.2 1.7 2.6 2.2 2.3l1-.6a1 1 0 0 1 1.3.3l1 1.2Z"
            fill="var(--color-brand-primary)"
          />
        </svg>
      </a>
    </div>
  );
}
