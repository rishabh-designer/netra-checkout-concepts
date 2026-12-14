import type { SVGProps } from "react";

export interface WhatsAppIconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  /** Rendered size in px: the label's font size (house rule). */
  size?: number;
}

/**
 * WhatsAppIcon — WhatsApp's speech bubble with its handset, a 16 box: the
 * bubble a 1.4 round stroke and the handset filled, both in currentColor
 * (like DownloadIcon).
 * Usage: <WhatsAppIcon size={14} />
 */
export function WhatsAppIcon({ size = 16, ...rest }: WhatsAppIconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden {...rest}>
      <path d="M8 1.75a6.25 6.25 0 0 0-5.38 9.43L1.75 14.25l3.15-.84A6.25 6.25 0 1 0 8 1.75Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      <path
        d="M5.95 5.05c.16-.36.52-.41.73-.1l.56.9c.12.2.08.46-.09.62l-.36.34c.31.77.97 1.43 1.74 1.74l.34-.36c.16-.17.42-.21.62-.09l.9.56c.31.21.26.57-.1.73-.62.3-1.33.34-1.99.05a5.1 5.1 0 0 1-2.4-2.4c-.29-.66-.25-1.37.05-1.99Z"
        fill="currentColor"
      />
    </svg>
  );
}
