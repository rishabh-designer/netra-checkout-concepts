import type { SVGProps } from "react";

export interface DownloadIconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  /** Size in px; usually matches the label's font size. */
  size?: number;
}

export function DownloadIcon({ size = 16, ...rest }: DownloadIconProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden {...rest}>
      <path d="M8 2.5v7.5M4.8 7l3.2 3.2L11.2 7M2.5 11v1.5c0 .55.45 1 1 1h9c.55 0 1-.45 1-1V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
