/* A rupee amount as a field shows it. The answer itself stays plain digits. */

/** Indian digit grouping: "5000000" → "50,00,000". */
export function groupRupees(amount: string): string {
  const digits = amount.replace(/^0+(?=\d)/, "");
  if (digits.length <= 3) return digits;
  return `${digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",")},${digits.slice(-3)}`;
}

/** Read out at its largest Indian unit, to two decimals: "450000" → "Rupees 4.5 Lakh". */
export function rupeesInWords(digits: string): string {
  const n = Number(digits);
  if (!n) return "";
  const [size, unit] = n >= 1e7 ? [n / 1e7, " Crore"] : n >= 1e5 ? [n / 1e5, " Lakh"] : n >= 1e3 ? [n / 1e3, " Thousand"] : [n, ""];
  return `Rupees ${size.toLocaleString("en-IN", { maximumFractionDigits: 2 })}${unit}`;
}
