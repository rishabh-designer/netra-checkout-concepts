"use client";

import { useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { usePortalTarget } from "@netra/lib/portal";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CloseButton } from "@netra/components/ui/IconButton";
import styles from "./SideDrawer.module.css";
import { EASE_OUT, EASE_STD } from "@netra/lib/motion";
import { useAtMost } from "@netra/lib/media";
import { useDialog } from "@netra/lib/dialog";

/** Same scrim as --color-scrim in CSS; a literal here so Motion can animate it. */
export const SCRIM = {
  hidden: { backgroundColor: "rgba(169, 172, 177, 0)", backdropFilter: "blur(0px)" },
  shown: { backgroundColor: "rgba(169, 172, 177, 0.8)", backdropFilter: "blur(6px)" },
};


export interface SideDrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Icon before the title, inside the heading. */
  titleIcon?: ReactNode;
  /** Content above the title, sharing the top row with ×. */
  aboveTitle?: ReactNode;
  /** Called with true/false as the pointer enters/leaves ×. */
  onCloseHover?: (on: boolean) => void;
  closeLabel: string;
  children: ReactNode;
  /** Pinned under the body (e.g. a price bar or Save button). */
  footer?: ReactNode;
  /** Panel width in px. */
  width?: number;
  /** "right" (default) or "left" docks the drawer; "center" is a popup; "bottom" is a sheet. */
  placement?: "right" | "left" | "center" | "bottom";
  /** On phones (≤900px), always show as a bottom sheet. */
  sheetOnMobile?: boolean;
  /** Gap between the title row and the content, in px (default 32). */
  headGap?: number;
  /** Center only: no padding, title row or footer; the children draw the whole panel (`title` still labels it). */
  bare?: boolean;
  /** Extra class on the panel (e.g. a bare modal's own radius). */
  className?: string;
}

/** Drawer shell: right- or left-docked panel, centred popup or bottom sheet, with scrim, Esc/× to close and a focus trap. */
export function SideDrawer({ open, onClose, title, titleIcon, aboveTitle, onCloseHover, closeLabel, children, footer, width = 624, placement: placementProp = "right", sheetOnMobile = false, headGap, bare = false, className }: SideDrawerProps) {
  // Phones (the sheet tier, ≤900): `sheetOnMobile` drawers rise as bottom sheets.
  const phone = useAtMost("sheet");
  const placement = sheetOnMobile && phone ? "bottom" : placementProp;
  const centered = placement === "center";
  const sheet = placement === "bottom";
  // Docked drawers slide in past their 32px gutter from their own edge.
  const offEdge = placement === "left" ? "calc(-100% - 32px)" : "calc(100% + 32px)";
  const reduced = useReducedMotion();
  const portalTarget = usePortalTarget();
  const closeRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  // Focus × on open (the panel itself if bare) and trap focus; Esc closes; page scroll is locked; focus returns to the opener.
  useDialog({ open, onClose, panelRef, initialFocusRef: bare ? undefined : closeRef });

  if (!portalTarget) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="side-drawer"
          className={styles.overlay}
          data-placement={placement}
          onClick={onClose}
          initial={SCRIM.hidden}
          animate={SCRIM.shown}
          exit={SCRIM.hidden}
          transition={{ duration: 0.45, ease: EASE_STD }}
        >
          <motion.div
            className={className ? `${styles.drawer} ${className}` : styles.drawer}
            ref={panelRef}
            tabIndex={-1}
            data-bare={bare || undefined}
            role="dialog"
            aria-modal="true"
            aria-labelledby={bare ? undefined : titleId}
            aria-label={bare ? title : undefined}
            style={sheet ? undefined : { width }}
            onClick={(e) => e.stopPropagation()}
            initial={centered ? { opacity: 0, y: reduced ? 0 : 12, scale: reduced ? 1 : 0.97 } : sheet ? { y: reduced ? 0 : "100%" } : { x: reduced ? 0 : offEdge }}
            animate={centered ? { opacity: 1, y: 0, scale: 1 } : sheet ? { y: 0 } : { x: 0 }}
            exit={centered ? { opacity: 0, y: reduced ? 0 : 8, scale: reduced ? 1 : 0.98 } : sheet ? { y: reduced ? 0 : "100%" } : { x: reduced ? 0 : offEdge }}
            transition={{ duration: centered ? 0.35 : 0.55, ease: EASE_OUT }}
          >
            {bare ? children : (
            <>
            <div className={styles.body} style={headGap !== undefined ? { gap: headGap } : undefined}>
              {aboveTitle ? (
                // Content above the title shares the top row with ×.
                <div className={styles.headStack}>
                  <div className={styles.head} data-top>
                    {aboveTitle}
                    <CloseButton ref={closeRef} label={closeLabel} onClick={onClose} onPointerEnter={() => onCloseHover?.(true)} onPointerLeave={() => onCloseHover?.(false)} />
                  </div>
                  <h2 id={titleId} className={styles.title} data-icon={titleIcon ? true : undefined}>{titleIcon}{title}</h2>
                </div>
              ) : (
                <div className={styles.head}>
                  <h2 id={titleId} className={styles.title} data-icon={titleIcon ? true : undefined}>{titleIcon}{title}</h2>
                  <CloseButton ref={closeRef} label={closeLabel} onClick={onClose} onPointerEnter={() => onCloseHover?.(true)} onPointerLeave={() => onCloseHover?.(false)} />
                </div>
              )}
              <div className={styles.content}>{children}</div>
            </div>
            {footer}
            </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    portalTarget,
  );
}
