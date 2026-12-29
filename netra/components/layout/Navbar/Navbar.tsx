import Link from "next/link";
import type { NavContent } from "@netra/types/productPage";
import { IkkatMark } from "@netra/components/ui/IkkatMark";
import styles from "./Navbar.module.css";
import { netraImage } from "@netra/lib/images";

export interface NavbarProps {
  content: NavContent;
  /** Opens the product list (the Policies dropdown). */
  onMenu?: () => void;
  onLogin?: () => void;
  /** Hover/focus on Login before the click (e.g. to preload its popup). */
  onLoginIntent?: () => void;
  /** When signed in, Login becomes a link here (the dashboard). */
  accountHref?: string;
}

export function Navbar({ content, onMenu, onLogin, onLoginIntent, accountHref }: NavbarProps) {
  return (
    <header className={styles.bar}>
      <div className={styles.inner}>
        <div className={styles.left}>
          <Link href="/" className={styles.logoButton} aria-label={content.logoAlt}>
            <img src={content.logoSrc} alt="" className={styles.logo} />
          </Link>
          <nav className={styles.nav} aria-label="Primary">
            {content.items.map((item, i) => {
              const labels = (
                <span className={styles.itemLabels}>
                  <span className={styles.itemLabel}>{item.label}</span>
                  <span className={`${styles.itemLabel} ${styles.itemLabelHover}`} aria-hidden>
                    {item.hoverLabel}
                  </span>
                </span>
              );
              return (
                <span key={item.label} className={styles.navEntry}>
                  {i > 0 && <IkkatMark className={styles.sep} />}
                  {item.hasDropdown ? (
                    <button type="button" className={styles.item} onClick={onMenu} aria-haspopup="dialog">
                      {labels}
                      <img src={netraImage("figma/nav-chevron.svg")} alt="" className={styles.chevron} />
                    </button>
                  ) : (
                    <Link href={item.href} className={styles.item}>
                      {labels}
                    </Link>
                  )}
                </span>
              );
            })}
          </nav>
        </div>
        <div className={styles.actions}>
          {accountHref ? (
            <Link href={accountHref} className={styles.login}>
              {content.accountLabel}
            </Link>
          ) : (
            <button type="button" className={styles.login} onClick={onLogin} onPointerEnter={onLoginIntent} onFocus={onLoginIntent}>
              {content.loginLabel}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
