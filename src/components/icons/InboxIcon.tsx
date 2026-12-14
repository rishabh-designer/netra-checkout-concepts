import type { SVGProps } from "react";

export interface InboxIconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  /** Rendered size in px: the label's font size (house rule). */
  size?: number;
}

/**
 * InboxIcon — an envelope, a 16 box and a 1.4 round stroke in currentColor
 * (like DownloadIcon).
 * Usage: <InboxIcon size={14} />
 */
export function InboxIcon({ size = 16, ...rest }: InboxIconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden {...rest}>
      <rect x="2" y="3.5" width="12" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M2.5 4.5 8 8.5l5.5-4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
