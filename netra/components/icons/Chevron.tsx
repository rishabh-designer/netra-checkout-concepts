import type { SVGProps } from "react";

const PATHS = {
  down: "m4 6 4 4 4-4",
  up: "m4 10 4-4 4 4",
  left: "M10 4 6 8l4 4",
  right: "m6 4 4 4-4 4",
} as const;

export interface ChevronProps extends Omit<SVGProps<SVGSVGElement>, "color" | "ref"> {
  dir?: keyof typeof PATHS;
  size?: number;
  color?: string;
}

export function Chevron({ dir = "down", size = 16, color = "currentColor", ...rest }: ChevronProps) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="none" aria-hidden {...rest}>
      <path d={PATHS[dir]} stroke={color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
