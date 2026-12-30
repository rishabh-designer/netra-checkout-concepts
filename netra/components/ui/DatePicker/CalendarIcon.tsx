/** The design system's Calendar icon (Peetal, Icon > Interface set). */
export function CalendarIcon({ size = 16, color = "var(--color-label-tertiary)" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        fill={color}
        d="M11.25 3H11V2.75C11 2.3355 10.664 2 10.25 2C9.836 2 9.5 2.3355 9.5 2.75V3H6.5V2.75C6.5 2.3355 6.164 2 5.75 2C5.336 2 5 2.3355 5 2.75V3H4.75C3.234 3 2 4.2335 2 5.75V11.25C2 12.7665 3.234 14 4.75 14H11.25C12.766 14 14 12.7665 14 11.25V5.75C14 4.2335 12.766 3 11.25 3ZM11.25 12.5H4.75C4.0605 12.5 3.5 11.939 3.5 11.25V6.5H12.5V11.25C12.5 11.939 11.9395 12.5 11.25 12.5ZM7 8.25V9.25C7 9.664 6.664 10 6.25 10H5.25C4.836 10 4.5 9.664 4.5 9.25V8.25C4.5 7.836 4.836 7.5 5.25 7.5H6.25C6.664 7.5 7 7.836 7 8.25Z"
      />
    </svg>
  );
}
